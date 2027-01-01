import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'
import { corsHeaders, isUuid, json, serverError, tooMany } from '../_shared/http.ts'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

const ADMIN_EMAIL = Deno.env.get('CMS_ADMIN_EMAIL') || ''

// HMAC-SHA256 signed token verification (matches cms-auth issuance)
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000
const TOKEN_SECRET = Deno.env.get('CMS_TOKEN_SECRET') || Deno.env.get('CMS_ADMIN_PASSWORD') || ''

const b64urlDecode = (s: string) => {
  s = s.replace(/-/g, '+').replace(/_/g, '/')
  const pad = s.length % 4 ? 4 - (s.length % 4) : 0
  const bin = atob(s + '='.repeat(pad))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

let _key: CryptoKey | null = null
async function getKey() {
  if (_key) return _key
  _key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(TOKEN_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  )
  return _key
}

async function isValidAdminToken(token: string): Promise<boolean> {
  if (!token || !TOKEN_SECRET || !ADMIN_EMAIL) return false
  const parts = token.split('.')
  if (parts.length !== 2) return false
  try {
    const payloadBytes = b64urlDecode(parts[0])
    const sigBytes = b64urlDecode(parts[1])
    const key = await getKey()
    const ok = await crypto.subtle.verify('HMAC', key, sigBytes, payloadBytes)
    if (!ok) return false
    const decoded = new TextDecoder().decode(payloadBytes)
    const [tokenEmail, tsStr] = decoded.split(':')
    const ts = Number(tsStr)
    const age = Date.now() - ts
    return tokenEmail === ADMIN_EMAIL && Number.isFinite(ts) && age >= 0 && age < TOKEN_TTL_MS
  } catch {
    return false
  }
}

async function requireAdmin(req: Request): Promise<boolean> {
  const auth = req.headers.get('authorization') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
  return await isValidAdminToken(token)
}

// Only what the payment record proves. How the money was then used is reported on
// the Transparency page, not claimed per donation.
function buildDonationStages(row: any) {
  const fmt = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null
  const succeeded = row.status === 'succeeded'
  const failed = row.status === 'failed'
  return [
    { label: 'Donation Started', completed: true, date: fmt(row.created_at), note: 'We received your details and sent you to Stripe to pay.' },
    {
      label: failed ? 'Payment Not Completed' : 'Payment Confirmed',
      completed: succeeded,
      date: succeeded ? fmt(row.updated_at || row.created_at) : null,
      note: failed ? 'You have not been charged.' : 'Stripe confirmed your payment and a receipt was sent to your email address.',
    },
  ]
}

/** "Riya Sen" → "Riya S.": enough to recognise yourself, not enough to identify you. */
function shortName(full: string | null): string {
  const [first = '', ...rest] = String(full || '').trim().split(/\s+/)
  return rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first
}

function buildApplicationStages(row: any) {
  const created = row.created_at ? new Date(row.created_at) : null
  const updated = row.updated_at ? new Date(row.updated_at) : created
  const fmt = (d: Date | null) =>
    d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null
  const status = String(row.status || 'pending').toLowerCase()
  const isReceived = !!created
  const isReviewing = ['reviewing', 'approved', 'rejected', 'waitlisted'].includes(status)
  const isDecided = ['approved', 'rejected'].includes(status)
  const decisionLabel =
    status === 'approved' ? 'Approved' :
    status === 'rejected' ? 'Rejected' :
    status === 'waitlisted' ? 'Waitlisted' : 'Decision Pending'
  return [
    { label: 'Application Received', completed: isReceived, date: fmt(created), note: 'We have your application and reference number.' },
    { label: 'Under Review', completed: isReviewing, date: isReviewing ? fmt(updated) : null, note: 'Our team is reviewing your details and any documents.' },
    { label: decisionLabel, completed: isDecided, date: isDecided ? fmt(updated) : null, note: isDecided ? (status === 'approved' ? 'Your application has been approved. We will be in touch with next steps.' : 'Your application could not be approved at this time.') : 'We will contact you once a decision is made.' },
  ]
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const url = new URL(req.url)
    // Path style: /data-api/<action>
    const segments = url.pathname.split('/').filter(Boolean)
    // Support both /data-api/<action> and /data-api?action=<action>
    let action = url.searchParams.get('action') || ''
    if (!action) {
      const last = segments[segments.length - 1] || ''
      // If the last segment is the function name itself, there's no action
      action = last === 'data-api' ? '' : last
    }

    if (action.startsWith('track-') && tooMany(req, 'track', 40, 60_000)) {
      return json({ error: 'Too many requests. Please wait a minute.' }, 429)
    }

    // ====== PUBLIC ======
    if (action === 'donor-wall' && req.method === 'GET') {
      const gateway = url.searchParams.get('gateway')
      const limit = Math.min(Math.max(Math.trunc(Number(url.searchParams.get('limit'))) || 50, 1), 200)
      let q = supabase
        .from('donations')
        .select('id, donor_name, cause, amount_cents, currency, created_at, metadata')
        .eq('status', 'succeeded')
        .eq('show_on_wall', true)
        // Monthly donations insert one row per charge, all linked back to the
        // first via parent_donation_id. Without this the wall would list the
        // same supporter again every month.
        .is('parent_donation_id', null)
        .order('created_at', { ascending: false })
        .limit(limit)
      if (gateway && gateway.toLowerCase() !== 'all') {
        const g = gateway.toLowerCase()
        const causeMap: Record<string, string> = {
          'medical aid': 'medical', medical: 'medical',
          education: 'education',
          registration: 'goldenage', goldenage: 'goldenage',
        }
        q = q.eq('cause', causeMap[g] || g)
      }
      const { data, error } = await q
      if (error) throw error
      const mapped = (data || []).map((d: any) => {
        const first = (d.donor_name || 'Anonymous').split(' ')[0]
        return {
          id: d.id,
          name: first,
          donor_first_name: first,
          city: d.metadata?.city || '',
          gateway: d.cause,
          amount: Math.round((d.amount_cents || 0) / 100),
          time: timeAgo(d.created_at),
          created_at: d.created_at,
        }
      })
      return json(mapped)
    }

    if (action === 'track-donation' && req.method === 'GET') {
      const ref = (url.searchParams.get('payment_id') || '').trim()
      const column = isUuid(ref) ? 'id'
        : /^cs_[A-Za-z0-9_]{10,200}$/.test(ref) ? 'stripe_session_id'
        : /^pi_[A-Za-z0-9_]{10,200}$/.test(ref) ? 'stripe_payment_intent'
        : /^in_[A-Za-z0-9_]{10,200}$/.test(ref) ? 'stripe_invoice_id'
        : null
      if (!column) return json({ error: 'Not found' })
      // The ID comes from Stripe, but a GoldenAge fee is stored in its own table.
      const { data: registration } = column === 'stripe_session_id'
        ? await supabase.from('goldenage_registrations').select('amount_cents, status, created_at, updated_at').eq(column, ref).maybeSingle()
        : { data: null }
      if (registration) {
        const status = ['paid', 'active'].includes(registration.status) ? 'succeeded' : registration.status === 'cancelled' ? 'failed' : 'pending'
        return json({
          amount: Math.round((registration.amount_cents || 0) / 100),
          gateway: 'goldenage',
          createdAt: new Date(registration.created_at).toLocaleDateString('en-IN'),
          status,
          stages: buildDonationStages({ ...registration, status }),
        })
      }
      const { data, error } = await supabase
        .from('donations')
        .select('cause, amount_cents, status, created_at, updated_at')
        .eq(column, ref)
        .maybeSingle()
      if (error) throw error
      if (!data) return json({ error: 'Not found' })
      return json({
        amount: Math.round((data.amount_cents || 0) / 100),
        gateway: data.cause,
        createdAt: new Date(data.created_at).toLocaleDateString('en-IN'),
        status: data.status,
        stages: buildDonationStages(data),
      })
    }

    if (action === 'track-registration' && req.method === 'GET') {
      const ref = (url.searchParams.get('id') || '').trim()
      if (!ref) return json({ error: 'Missing id' }, 400)
      const { data, error } = await supabase
        .from('goldenage_registrations')
        .select('registration_ref, parent_name, status, created_at')
        .eq('registration_ref', ref)
        .maybeSingle()
      if (error) throw error
      if (!data) return json({ error: 'Not found' })
      const status = ['paid', 'active'].includes(data.status) ? 'Active' : data.status === 'pending' ? 'Pending' : 'Closed'
      const completedCount = data.status === 'active' ? 4 : data.status === 'paid' ? 1 : 0
      const STEP_META = [
        { label: 'Registration Confirmed', desc: 'Your registration and payment have been received.' },
        { label: 'Coordinator Assigned', desc: 'An AGSWS coordinator will contact you.' },
        { label: 'First Wellness Check', desc: 'Your parent will be visited and briefed.' },
        { label: 'Emergency Support Active', desc: 'Emergency support for your parent is switched on.' },
      ]
      return json({
        parentName: shortName(data.parent_name),
        status,
        case_status: data.status,
        created_at: data.created_at,
        steps: STEP_META.map((m, i) => ({
          label: m.label,
          completed: i < completedCount,
          date: i === 0 && data.created_at ? new Date(data.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null,
          desc: m.desc,
        })),
      })
    }

    if (action === 'track-volunteer' && req.method === 'GET') {
      const ref = (url.searchParams.get('id') || '').trim()
      if (!ref) return json({ error: 'Missing id' }, 400)
      const upper = ref.toUpperCase()
      if (!/^[A-Z0-9-]{3,40}$/.test(upper)) return json({ error: 'Not registered' })
      const { data, error } = await supabase
        .from('cms_volunteers')
        .select('id, volunteer_id, name, role, since, total_hours, hours_field, hours_medical, hours_education, hours_admin, activities_json, certificate_password, is_published, created_at')
        .ilike('volunteer_id', upper)
        .maybeSingle()
      if (error) throw error
      if (!data || !data.is_published) return json({ error: 'Not registered' })
      let activities: any[] = []
      try { const p = JSON.parse(data.activities_json || '[]'); if (Array.isArray(p)) activities = p } catch {}
      const categories = {
        field: data.hours_field || 0,
        medical: data.hours_medical || 0,
        education: data.hours_education || 0,
        admin: data.hours_admin || 0,
      }
      const total = data.total_hours
        || (categories.field + categories.medical + categories.education + categories.admin)
      return json({
        ref: data.volunteer_id,
        name: data.name,
        role: data.role || 'Volunteer',
        since: data.since || new Date(data.created_at).getFullYear().toString(),
        status: 'active',
        totalHours: total,
        categories,
        activities,
        hasCertificatePassword: !!(data.certificate_password && String(data.certificate_password).length > 0),
      })
    }

    if (action === 'request-certificate' && req.method === 'POST') {
      const body = await req.json().catch(() => ({}))
      const id = String(body.id || '').trim().toUpperCase()
      const password = String(body.password || '')
      if (!id || !password) return json({ error: 'Missing id or password' }, 400)
      if (!/^[A-Z0-9-]{3,40}$/.test(id) || password.length > 200) return json({ error: 'Incorrect certificate password' })
      if (tooMany(req, 'certificate', 8, 10 * 60_000)) return json({ error: 'Too many attempts. Please try again in a few minutes.' }, 429)
      const { data, error } = await supabase
        .from('cms_volunteers')
        .select('volunteer_id, name, role, since, total_hours, hours_field, hours_medical, hours_education, hours_admin, certificate_password, is_published, created_at')
        .ilike('volunteer_id', id)
        .maybeSingle()
      if (error) throw error
      if (!data || !data.is_published) return json({ error: 'Volunteer not found' })
      if (!data.certificate_password) return json({ error: 'Certificate password not yet set for this volunteer. Please contact AGSWS.' })
      const { data: ok, error: vErr } = await supabase.rpc('verify_volunteer_password', {
        _volunteer_id: id,
        _password: password,
      })
      if (vErr) throw vErr
      if (!ok) return json({ error: 'Incorrect certificate password' })
      const totalHours = data.total_hours
        || ((data.hours_field || 0) + (data.hours_medical || 0) + (data.hours_education || 0) + (data.hours_admin || 0))
      return json({
        ok: true,
        certificate: {
          ref: data.volunteer_id,
          name: data.name,
          role: data.role || 'Volunteer',
          since: data.since || new Date(data.created_at).getFullYear().toString(),
          totalHours,
          issuedOn: new Date().toISOString(),
        },
      })
    }

    // Public application status tracker — exposes only non-sensitive info
    if (action === 'track-application' && req.method === 'GET') {
      const ref = (url.searchParams.get('id') || '').trim().toUpperCase()
      if (!ref) return json({ error: 'Missing id' }, 400)
      const { data, error } = await supabase
        .from('support_applications')
        .select('application_ref, applicant_name, type, status, created_at, updated_at')
        .eq('application_ref', ref)
        .maybeSingle()
      if (error) throw error
      if (!data) return json({ error: 'Not found' })
      return json({
        ref: data.application_ref,
        name: shortName(data.applicant_name),
        type: data.type,
        status: data.status,
        created_at: data.created_at,
        updated_at: data.updated_at,
        stages: buildApplicationStages(data),
      })
    }

    // Direct upload to private application-docs bucket — used by the public
    // apply form. We accept multipart uploads here (rather than handing out a
    // signed URL) so the bucket can stay strictly private and the client
    // never needs storage credentials. Validates type + size server-side.
    if (action === 'upload-application-doc' && req.method === 'POST') {
      if (tooMany(req, 'upload', 20, 10 * 60_000)) return json({ error: 'Too many uploads. Please try again in a few minutes.' }, 429)
      const ALLOWED = new Set(['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'])
      const MAX_BYTES = 5 * 1024 * 1024
      const form = await req.formData()
      const file = form.get('file') as File | null
      const refKey = String(form.get('ref') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
      if (!file) return json({ error: 'No file provided' }, 400)
      if (!ALLOWED.has(file.type)) return json({ error: 'Unsupported file type' }, 400)
      if (file.size > MAX_BYTES) return json({ error: 'File exceeds 5 MB' }, 400)
      if (!refKey) return json({ error: 'Missing ref' }, 400)
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80)
      const path = `${refKey}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeName}`
      const { error: upErr } = await supabase.storage
        .from('application-docs')
        .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type })
      if (upErr) throw upErr
      return json({ path, name: file.name, size: file.size, type: file.type })
    }

    // Admin-only: returns a short-lived signed URL for an application doc
    if (action === 'admin-application-doc-url' && req.method === 'GET') {
      if (!(await requireAdmin(req))) return json({ error: 'Unauthorized' }, 401)
      const path = url.searchParams.get('path') || ''
      if (!path) return json({ error: 'Missing path' }, 400)
      const { data, error } = await supabase.storage
        .from('application-docs')
        .createSignedUrl(path, 60 * 10)
      if (error) throw error
      return json({ url: data.signedUrl, expires_in: 600 })
    }

    // ====== ADMIN ======
    if (action === 'admin-donations' && req.method === 'GET') {
      if (!(await requireAdmin(req))) return json({ error: 'Unauthorized' }, 401)
      const gateway = (url.searchParams.get('gateway') || '').toLowerCase()
      let q = supabase.from('donations').select('*').order('created_at', { ascending: false }).limit(500)
      if (gateway === 'education') q = q.eq('cause', 'education')
      else if (gateway === 'medical') q = q.eq('cause', 'medical')
      const { data, error } = await q
      if (error) throw error
      return json(data || [])
    }

    if (action === 'admin-registrations' && req.method === 'GET') {
      if (!(await requireAdmin(req))) return json({ error: 'Unauthorized' }, 401)
      const { data, error } = await supabase
        .from('goldenage_registrations')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500)
      if (error) throw error
      return json(data || [])
    }

    return json({ error: `Unknown action: ${action}` }, 404)
  } catch (err) {
    return serverError('data-api', err)
  }
})

function timeAgo(iso?: string): string {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 7) return `${d}d ago`
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}
