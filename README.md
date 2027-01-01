# AGSWS website

The website and CMS of The Ascension Group Social Welfare Society, Kolkata.
React, TypeScript, Vite and Tailwind, with Supabase (data, edge functions), Stripe
(donations) and Resend (email). Hosted on Vercel.

```sh
cp .env.example .env   # fill in the Supabase values
bun install
bun run dev
```

- `bun run test` runs the tests, `bun run build` makes a production build.
- Content is edited at `/admin`. Sample content appears only in demo builds
  (`VITE_DEMO_MODE=true`).
- See [DEPLOYMENT.md](DEPLOYMENT.md) before going live.
