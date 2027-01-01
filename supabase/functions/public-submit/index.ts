// Receives every public form: support applications, CSR, volunteering, contact,
// event registrations and the newsletter. Visitors have no access to the tables.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'
import { corsHeaders, isEmail, isUuid, json, line, multiline, serverError, tooMany } from '../_shared/http.ts'

const INTERNAL_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabaseAdmin = createClient(Deno.env.get('SUPABASE_URL')!, INTERNAL_KEY)

const TYPES = new Set(['medical', 'education', 'csr', 'event_registration', 'volunteer', 'general'])
const MAX_FORM_BYTES = 20_000

/** Emails are best effort: a mail problem must not lose a saved application. */
async function sendEmail(type: string, to: string, data: Record<string, unknown>) {
  try {
    const { error } = await supabaseAdmin.functions.invoke('send-email', {
      headers: { 'x-internal-key': INTERNAL_KEY },
      body: { type, to, data },
    })
    if (error) console.error(`[public-submit email ${type}]`, error.message)
  } catch (e) {
    console.error(`[public-submit email ${type}]`, e)
  }
}

async function seatsTaken(eventId: string): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from('support_applications')
    .select('attendees:form_data->attendees')
    .eq('type', 'event_registration')
    .eq('form_data->>event_id', eventId)
    .not('status', 'in', '(rejected,waitlisted)')
  if (error) throw error
  return (data || []).reduce((sum: number, r: any) => sum + (Number(r.attendees) || 1), 0)
}

async function supportApplication(payload: any) {
  const type = line(payload.type, 50) || 'general'
  const applicant_name = line(payload.applicant_name, 200)
  const email = line(payload.email, 254).toLowerCase()
  const phone = line(payload.phone, 30)
  const form_data = payload.form_data && typeof payload.form_data === 'object' && !Array.isArray(payload.form_data)
    ? payload.form_data
    : {}

  if (!TYPES.has(type)) return json({ error: 'Unknown form type' }, 400)
  if (!applicant_name || !phone) return json({ error: 'Please fill in your name and phone number.' }, 400)
  if (!isEmail(email)) return json({ error: 'Please enter a valid email address.' }, 400)
  if (JSON.stringify(form_data).length > MAX_FORM_BYTES) return json({ error: 'That message is too long.' }, 400)

  // The server decides whether an event is full; the browser only guesses.
  let status = 'pending'
  let event: any = null
  if (type === 'event_registration') {
    const eventId = String(form_data.event_id || '')
    if (!isUuid(eventId)) return json({ error: 'This event was not found.' }, 400)
    const { data, error } = await supabaseAdmin
      .from('cms_events').select('title, event_date, location, capacity').eq('id', eventId).eq('is_published', true).maybeSingle()
    if (error) throw error
    if (!data) return json({ error: 'This event was not found.' }, 400)
    if (data.event_date && new Date(data.event_date) < new Date()) return json({ error: 'Registration for this event is closed.' }, 400)
    event = data
    const attendees = Math.min(10, Math.max(1, Math.trunc(Number(form_data.attendees)) || 1))
    Object.assign(form_data, { attendees, event_title: event.title, event_date: event.event_date, event_location: event.location })
    if (event.capacity && (await seatsTaken(eventId)) + attendees > event.capacity) status = 'waitlisted'
    form_data.waitlisted = status === 'waitlisted'
  }

  const { data, error } = await supabaseAdmin
    .from('support_applications')
    .insert({ type, applicant_name, email, phone, status, form_data })
    .select('application_ref')
    .single()
  if (error) throw error

  const summary = { application_ref: data.application_ref, applicant_name, email, phone, type }
  const message = multiline(form_data.message, 3000)
  const jobs = [sendEmail('admin-application', 'admin', { ...summary, subject: line(form_data.subject, 120), message })]
  if (event) {
    jobs.push(sendEmail('event-confirmation', email, {
      ...summary,
      event_title: event.title,
      event_date: event.event_date,
      location: event.location,
      attendees: form_data.attendees,
      status,
    }))
  } else if (type === 'medical' || type === 'education') {
    jobs.push(sendEmail('application-confirmation', email, { ...summary, documents: form_data.documents }))
  }
  await Promise.all(jobs)

  return json({ application_ref: data.application_ref, status })
}

async function newsletter(payload: any) {
  const email = line(payload.email, 254).toLowerCase()
  const name = line(payload.name, 120) || null
  if (!isEmail(email)) return json({ error: 'Please enter a valid email address.' }, 400)
  const { error } = await supabaseAdmin
    .from('newsletter_subscriptions')
    .insert({ email, name, source: line(payload.source, 40) || 'website' })
  // 23505 = already on the list. The answer is the same, so nobody can use the
  // form to find out who subscribes.
  if (error && error.code !== '23505') throw error
  if (!error) await sendEmail('newsletter-welcome', email, { name })
  return json({ subscribed: true })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') return json({ error: 'Bad request' }, 400)
    const payload = body.payload && typeof body.payload === 'object' ? body.payload : {}

    if (body.kind === 'event_seats_taken') {
      if (tooMany(req, 'seats', 60, 60_000)) return json({ error: 'Too many requests. Please wait a minute.' }, 429)
      const eventId = String(body.event_id || '')
      if (!isUuid(eventId)) return json({ seats: 0 })
      return json({ seats: await seatsTaken(eventId) })
    }

    if (body.kind !== 'support_application' && body.kind !== 'newsletter') return json({ error: 'Unknown kind' }, 400)
    if (tooMany(req, 'submit', 8, 10 * 60_000)) {
      return json({ error: 'Too many messages in a short time. Please try again in a few minutes.' }, 429)
    }
    return body.kind === 'newsletter' ? await newsletter(payload) : await supportApplication(payload)
  } catch (err) {
    return serverError('public-submit', err)
  }
})
