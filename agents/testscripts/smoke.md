# TS-P1-smoke

## Context Zero

- OS: Windows (user environment)
- Runtime: Node.js 22.11.0
- Package manager: npm 10.9.0
- Build target: Vite production bundle + Convex-ready backend scaffold
- Constraints: no Convex auth completed yet, so backend functions are scaffolded but not synced

## Objective

Verify the root app builds, the casino-style frontend renders, and the Convex/payment/agent scaffolding exists in the expected paths.

## Run

```bash
npm install
npm run build
```

## Expected observations

- Vite build succeeds.
- `dist/` is created.
- `convex/schema.js`, `convex/app.js`, `convex/agents.js`, and `convex/payments.js` exist.
- `agents/openclaws/` contains the agent docs.

## Artifact capture

- Build log from terminal
- Output folder: `dist/`

## Limitations

- Does not validate live Convex sync until the operator runs `npx convex dev`.
