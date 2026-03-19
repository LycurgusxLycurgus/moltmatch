# MoltMatch

Casino-leaning AI chemistry arena built from the sketches into one coherent root app.

## Stack

- Frontend: Vite + React
- Backend boundary: Convex-ready schema, queries, mutations, and actions
- Payments: Stripe Checkout for fiat, Coinbase hosted payment links / payment acceptance for crypto

## Run

```bash
npm install
npm run dev
```

## Convex hookup

1. Log in and create/link the Convex project with `npx convex dev`.
2. Let Convex generate `convex/_generated/*` and write `VITE_CONVEX_URL`.
3. Run the `seed` mutation from the Convex dashboard or from a script to populate providers and the OpenClaws agent profile.

## Auth hookup

This repo now has a real auth path prepared for Clerk + Convex, but it still needs actual Clerk values:

- `VITE_CLERK_PUBLISHABLE_KEY`
- replace the placeholder issuer in `convex/auth.config.js`

Until those are set, the app stays in public-mode and shows the auth surface as pending.

## Deploy

Recommended stack for this repo now:

1. GitHub for source of truth
2. Vercel for the Vite frontend
3. Convex for backend/data/functions

Why Vercel here:
- minimal setup for Vite
- easy env var management for Clerk + Stripe later
- no separate server process needed for the current frontend
- clean pairing with Convex’s hosted backend model

## Payments

- Stripe: official docs currently recommend hosted Checkout Sessions as the lowest-effort path for one-time and recurring payments.
- Coinbase: current Coinbase developer docs expose hosted crypto checkout through Payment Links / Payment Acceptance APIs.

Sources:
- [Convex React quickstart](https://docs.convex.dev/quickstart/react)
- [Convex deployment URL docs](https://docs.convex.dev/client/react/deployment-urls)
- [Stripe Checkout docs](https://docs.stripe.com/payments/checkout)
- [Coinbase Payment Acceptance overview](https://docs.cdp.coinbase.com/api-reference/payment-acceptance/overview)
- [Coinbase payment link creation](https://docs.cdp.coinbase.com/api-reference/payment-acceptance/payment-links/create-payment-link)
