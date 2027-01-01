# Deploying the AGSWS prototype

A prototype build lets a client walk the whole site — including a donation from
form to receipt — before Stripe is connected. It is **not** the production
configuration; see "Going live" below.

## Prototype build

Set these environment variables in your host's dashboard:

| Variable | Prototype value | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | `https://bvdhqgaupyuqqsuxbtph.supabase.co` | CMS content |
| `VITE_SUPABASE_PROJECT_ID` | `bvdhqgaupyuqqsuxbtph` | CMS content |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | *(the anon key from `.env`)* | CMS content |
| `VITE_DEMO_MODE` | `true` | Skips payment, blocks search indexing |
| `VITE_SITE_URL` | the preview URL | Canonical + share links |

Build settings: **build command** `bun run vite build`, **output directory**
`dist`. Use `bun run vite build`, not `bun run build` — the latter runs a
sitemap step that fails when the project path contains spaces.

`vercel.json` already routes every path to `index.html`, so refreshing a deep
link like `/donate/medical` works instead of 404ing.

### What `VITE_DEMO_MODE=true` changes

- **Donate and GoldenAge registration skip Stripe.** The visitor goes straight
  to the real thank-you page, which shows a yellow "Demo preview — no payment
  was taken" notice. The downloadable PDF receipt carries a `Status: DEMO` row.
- **Search engines are blocked twice over:** `robots.txt` becomes a blanket
  disallow, and every page carries `<meta name="robots" content="noindex, nofollow">`.

Everything else is real. Contact, Apply for Support, CSR, event registration and
the newsletter all write to Supabase, so submissions from the demo appear in the
admin dashboard.

## The `api/` directory is excluded

`.vercelignore` keeps `api/` out of the deployment. Those handlers are legacy:
the frontend rewrites every `/api/*` call to a Supabase Edge Function at runtime
(`src/hooks/useAdminAPI.ts`), so nothing in the browser ever requests them.

Four of them hold `SUPABASE_SERVICE_ROLE_KEY`, so excluding them means that key
never needs to be configured in Vercel. Delete `.vercelignore` if you ever move
back to Vercel-hosted API routes.

## What still needs credentials

These are not blockers for a prototype, but nothing that depends on them will work:

- **Admin login** (`/admin/login`) — needs `CMS_ADMIN_EMAIL`, `CMS_ADMIN_PASSWORD`
  and `CMS_TOKEN_SECRET` set as Supabase edge function secrets.
- **Outgoing email** — receipts and notifications need `RESEND_API_KEY`. Form
  submissions still save; only the email is skipped.
- **Payments** — need the Stripe keys and webhook secret.

## Going live

The website deploys by itself on every push to `main`. The server side does not:
do these steps once, in this order.

1. **Vercel.** Make sure `VITE_DEMO_MODE` is absent or `false` for Production, and
   set `VITE_SITE_URL` to the real domain. With `VITE_DEMO_MODE=true` the site shows
   sample figures, skips Stripe and hides from search engines.

2. **Supabase secrets** (Edge Functions → Secrets):

   | Secret | Value |
   |---|---|
   | `SITE_URL` | The real domain, e.g. `https://agsws.org` |
   | `ALLOWED_ORIGINS` | Optional. Other addresses a donor may return to, comma separated |
   | `CMS_ADMIN_EMAIL`, `CMS_ADMIN_PASSWORD` | CMS login. Use a long, unique password |
   | `CMS_TOKEN_SECRET` | A long random string that signs CMS sessions |
   | `RESEND_API_KEY` | Sends the emails |
   | `EMAIL_FROM` | e.g. `AGSWS <hello@agsws.org>`, on a domain verified in Resend |
   | `CONTACT_PHONE` | Optional. Helpline shown in application emails |
   | `STRIPE_ENV` | `sandbox` or `live` |
   | `STRIPE_SANDBOX_API_KEY`, `STRIPE_LIVE_API_KEY` | Stripe secret keys |
   | `PAYMENTS_SANDBOX_WEBHOOK_SECRET`, `PAYMENTS_LIVE_WEBHOOK_SECRET` | From step 5 |

3. **Edge functions.** Already deployed (see below). After changing one, redeploy it:

   ```bash
   bunx supabase login
   bunx supabase functions deploy --project-ref bvdhqgaupyuqqsuxbtph
   ```

4. **Database changes.** Already applied (see below). Do not run `supabase db push`
   on this project: its schema was created in one step, so its migration history does
   not match the files here. Run a new migration file in the SQL editor instead.

5. **Stripe webhook.** Endpoint
   `https://bvdhqgaupyuqqsuxbtph.supabase.co/functions/v1/payments-webhook`
   (append `?env=live` for live mode). Events: `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`,
   `checkout.session.expired`, `invoice.paid`, `customer.subscription.updated`,
   `customer.subscription.deleted`.

6. **Enter the real content in the CMS.** Figures, team, partners, testimonials,
   phone and address stay hidden until they are entered. Delete any sample rows an
   earlier migration added (Updates, Impact Zones).

7. **Test** one single and one monthly donation in Stripe's sandbox. Recurring
   charges on Indian cards fall under RBI e-mandate rules.

Before GoldenAge Care is switched on: its form asks for an ID and a photograph but
does not store them yet.

### Already applied to Supabase (project `bvdhqgaupyuqqsuxbtph`)

- All seven edge functions, as in this repository (1 January 2027).
- `lock_down_public_writes`: visitors can no longer write to the tables directly.
- The `monthly_donations` migration: `frequency`, `stripe_subscription_id`,
  `stripe_invoice_id`, `subscription_status` and `parent_donation_id` on
  `donations`, plus a donor-wall function that shows a monthly donor once.
- `create-stripe-donation` and `payments-webhook` (both with `verify_jwt: false`,
  which the webhook requires — Stripe sends no JWT).
