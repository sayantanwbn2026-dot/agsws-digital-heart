// Creates a Stripe Checkout session for a donation (one-time or monthly) or a
// GoldenAge registration. Monthly donations use a Stripe subscription; later
// monthly charges are recorded by payments-webhook on `invoice.paid`.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'
import { type StripeEnv, createStripeClient } from '../_shared/stripe.ts'
import { corsHeaders, isEmail, json, line, multiline, serverError, tooMany } from '../_shared/http.ts'

const SITE_URL = (Deno.env.get('SITE_URL') || 'https://agsws.org').replace(/\/+$/, '')
// Donors may only be sent back to these sites after paying. Add others, such as a
// preview address, to ALLOWED_ORIGINS (comma separated).
const ALLOWED_ORIGINS = new Set([
  SITE_URL,
  SITE_URL.replace('://', '://www.'),
  'https://agsws-digital-heart.vercel.app',
  ...(Deno.env.get('ALLOWED_ORIGINS') || '').split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean),
])

const isOwnUrl = (value: unknown): value is string => {
  try { return ALLOWED_ORIGINS.has(new URL(String(value)).origin) } catch { return false }
}

const CAUSES = new Set(['medical', 'education', 'goldenage'])

interface DonationBody {
  cause: 'medical' | 'education' | 'goldenage'
  amount: number
  donor_name: string
  donor_email: string
  donor_phone?: string
  is_gift?: boolean
  gift_recipient_name?: string
  gift_recipient_email?: string
  gift_message?: string
  show_on_wall?: boolean
  registrant_city?: string
  relation?: string
  parent_name?: string
  parent_age?: number
  parent_address?: string
  emergency_contact_name?: string
  emergency_contact_phone?: string
  medical_condition?: string
  blood_group?: string
  alternative_phone?: string
  plan_label?: string
  frequency?: 'once' | 'monthly'
  success_url: string
  cancel_url: string
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    if (tooMany(req, 'donate', 12, 10 * 60_000)) return json({ error: 'Too many attempts. Please try again in a few minutes.' }, 429)
    const raw = await req.json().catch(() => null)
    if (!raw || !CAUSES.has(raw.cause)) return json({ error: 'Bad request' }, 400)
    const body: DonationBody = {
      ...raw,
      amount: Number(raw.amount),
      donor_name: line(raw.donor_name, 120),
      donor_email: line(raw.donor_email, 254).toLowerCase(),
      donor_phone: line(raw.donor_phone, 30),
      gift_recipient_name: line(raw.gift_recipient_name, 120),
      gift_recipient_email: line(raw.gift_recipient_email, 254).toLowerCase(),
      gift_message: multiline(raw.gift_message, 300),
      parent_address: multiline(raw.parent_address, 500),
      medical_condition: multiline(raw.medical_condition, 1000),
      plan_label: line(raw.plan_label, 80),
    }
    if (!body.donor_name || !isEmail(body.donor_email)) return json({ error: 'Please enter your name and a valid email address.' }, 400)
    if (!Number.isInteger(body.amount) || body.amount < 1 || body.amount > 1000000) return json({ error: 'Amount out of range' }, 400)
    if (body.gift_recipient_email && !isEmail(body.gift_recipient_email)) return json({ error: "Please check the recipient's email address." }, 400)
    if (!isOwnUrl(body.success_url) || !isOwnUrl(body.cancel_url)) return json({ error: 'Unknown return address' }, 400)

    // Stripe environment is determined server-side; clients cannot force sandbox/live.
    const env: StripeEnv = Deno.env.get('STRIPE_ENV') === 'live' ? 'live' : 'sandbox'
    const stripe = createStripeClient(env)

    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const amountCents = Math.round(body.amount * 100)
    // GoldenAge is a one-off registration fee; only donations can repeat.
    const isMonthly = body.frequency === 'monthly' && body.cause !== 'goldenage'

    if (body.cause === 'goldenage') {
      const { data: rows, error } = await supabase
        .from('cms_sections').select('section_key, content').in('section_key', ['feature_flags', 'register_parent'])
      if (error) throw error
      const section = (key: string) => rows?.find((r: any) => r.section_key === key)?.content || {}
      if (section('feature_flags').goldenage_enabled !== true) return json({ error: 'Registration is closed at the moment.' }, 403)
      // The price comes from the CMS, never from the browser.
      const saved = section('register_parent').plans
      const prices = Array.isArray(saved) && saved.length ? saved.map((p: any) => Number(p?.amount)) : [3500, 5000, 8000]
      if (!prices.includes(body.amount)) return json({ error: 'Please choose one of the plans.' }, 400)
    }

    // Pre-create row
    let recordId = ''
    if (body.cause === 'goldenage') {
      const { data, error } = await supabase.from('goldenage_registrations').insert({
        registrant_name: body.donor_name,
        registrant_email: body.donor_email,
        registrant_phone: body.donor_phone || '',
        registrant_city: body.registrant_city,
        relation: body.relation,
        parent_name: body.parent_name || body.donor_name,
        parent_age: body.parent_age,
        parent_address: body.parent_address,
        emergency_contact_name: body.emergency_contact_name,
        emergency_contact_phone: body.emergency_contact_phone,
        medical_condition: body.medical_condition,
        blood_group: body.blood_group,
        alternative_phone: body.alternative_phone,
        plan_label: body.plan_label,
        amount_cents: amountCents,
      }).select('id, registration_ref').single()
      if (error) throw error
      recordId = data.id
    } else {
      const { data, error } = await supabase.from('donations').insert({
        cause: body.cause,
        amount_cents: amountCents,
        donor_name: body.donor_name,
        donor_email: body.donor_email,
        donor_phone: body.donor_phone,
        is_gift: body.is_gift === true,
        gift_recipient_name: body.gift_recipient_name,
        gift_recipient_email: body.gift_recipient_email,
        gift_message: body.gift_message,
        show_on_wall: body.show_on_wall === true,
        frequency: isMonthly ? 'monthly' : 'once',
      }).select('id').single()
      if (error) throw error
      recordId = data.id
    }

    const productName =
      body.cause === 'medical' ? 'AGSWS Medical Aid Donation' :
      body.cause === 'education' ? 'AGSWS Education Support Donation' :
      'AGSWS GoldenAge Care Registration'

    const recordMeta = { record_id: recordId, cause: body.cause }
    const session = await stripe.checkout.sessions.create({
      // A subscription charges now and then on the same date each month.
      mode: isMonthly ? 'subscription' : 'payment',
      success_url: `${body.success_url}${body.success_url.includes('?') ? '&' : '?'}session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: body.cancel_url,
      customer_email: body.donor_email,
      line_items: [{
        price_data: {
          currency: 'inr',
          unit_amount: amountCents,
          product_data: { name: isMonthly ? `${productName} (Monthly)` : productName },
          ...(isMonthly ? { recurring: { interval: 'month' as const } } : {}),
        },
        quantity: 1,
      }],
      metadata: { ...recordMeta, donor_name: body.donor_name, frequency: isMonthly ? 'monthly' : 'once' },
      // payment_intent_data is only valid in payment mode; subscriptions carry
      // the same metadata so renewal invoices can be traced to this donation.
      ...(isMonthly
        ? { subscription_data: { metadata: recordMeta } }
        : { payment_intent_data: { metadata: recordMeta } }),
    })

    const targetTable = body.cause === 'goldenage' ? 'goldenage_registrations' : 'donations'
    await supabase.from(targetTable).update({ stripe_session_id: session.id }).eq('id', recordId)

    return json({ session_id: session.id, url: session.url })
  } catch (err) {
    return serverError('create-stripe-donation', err)
  }
})
