# AGENTS.md

## Overview

Single-file Express 5 API in `index.js`, ESM (`"type": "module"`), backed by MongoDB Atlas. No build step, test suite, or linter — don't invent or assume them.

Routes: `GET /` → `Hello World!`, plus `/plans`, `/users`, `/jobs`, `/applications`, `/companies`, `/saved-jobs`, `/notifications`, `/billing`, and `/admin/payments`. Write routes validate payloads and expect user context forwarded by the authenticated Next.js API routes. Set the same `SMART_HIRE_API_SECRET` in the client and server environments to protect those routes from direct requests; do not expose this API publicly without that protection.

Collections in `SmartHiredb`: `user`, `jobs`, `applications`, `companies`, `savedJobs`, `subscriptions`, `payments`, `notifications`, `settings`. Indexes are created at startup. The catalog in `PLAN_CATALOG` in `index.js` has a Free plan plus a one-time Unlimited plan per role (3 lifetime job posts for recruiters, 3 lifetime applications for seekers). Legacy subscription plans (Pro/Premium/Growth/Enterprise) stay hidden for old records. Admin-set upgrade prices live in the `settings` document `{ key: 'billing', seekerPriceCents, recruiterPriceCents, currency }`; keep `SmartHire-client/lib/plans.ts` in sync.

Additional write/status routes: `PATCH /jobs/:id/status`, `DELETE /jobs/:id`, `PATCH /companies/:id`, `PATCH /companies/:id/status` (admin), `PATCH /applications/:id/status` (recruiter/admin), `PATCH /users/:id` (admin), `GET|POST /saved-jobs`, `DELETE /saved-jobs/:jobId`, `GET /billing/me`, `GET /billing/settings` (public), `PATCH /billing/settings` (admin), `POST /billing/checkout`, and `GET /admin/payments`. Application status values are `Applied`, `Under Review`, `Shortlisted`, `Rejected`, `Offered` (legacy `new` is read as `Applied`). `POST /applications` requires a `resume` object (`fileName`, `mimeType`, `size`, base64 `data`); PDF/DOC/DOCX up to 5 MB is stored as `resume` metadata plus `resumeData`, which `GET /applications` strips from its response. `express.json({ limit: '8mb' })` covers the upload payload.

Stripe uses the REST API directly (no npm dependency). `POST /webhooks/stripe` must stay registered before `express.json()` because it verifies the raw body with `STRIPE_WEBHOOK_SECRET`. Checkout is a one-time `mode: 'payment'` session whose amount comes from the admin billing settings (no pre-created Stripe price ids). It needs `STRIPE_SECRET_KEY` and `CLIENT_URL` (or `BETTER_AUTH_URL`); without them checkout returns 503. After payment Stripe redirects to the client's `/api/billing/checkout/complete`, which calls `GET /billing/checkout/verify` to activate the plan immediately; the `checkout.session.completed` webhook performs the same idempotent fulfillment (payment record + notification) when it arrives. The webhook marks the subscription `planId: 'unlimited'` and records the payment only when `payment_status: 'paid'`. Legacy `STRIPE_PRICE_*` ids are only used to map old subscription webhooks. Status changes, company reviews, and paid upgrades create records in `notifications`; there is no email provider configured yet.

## Run

```bash
npm install
npm run dev
```

- Requires Node >= 20.19 (mongodb v7); last verified on Node 24.
- Listens on `PORT` (default 5000).
- `npm test` is a placeholder that exits 1. Verify changes by starting the server and requesting the affected route.
- `index.js` is not import-safe: importing it connects to Mongo and starts the HTTP server as a side effect. Refactor app creation into a separate module before importing it from scripts or tests.

## Database

- `MONGODB_URI` lives in gitignored `.env` and is loaded via `dotenv/config`; it holds live Atlas credentials — never print, commit, or paste them.
- Use the direct seed-list URI (`mongodb://host1,host2,host3/...?tls=true&replicaSet=...&authSource=admin`), not `mongodb+srv`. On this machine Node's bundled resolver (`c-ares`) queries a dead `127.0.0.1:53`, so SRV lookups fail with `querySrv ECONNREFUSED` while direct hostnames resolve through the OS resolver.
- The code uses `client.db("SmartHiredb")` explicitly, with collections `user`, `jobs`, and `applications`. Ignore older notes claiming the default `test` database.
- A missing `MONGODB_URI` logs and exits with code 1; a connection failure rejects the top-level `await` and crashes the process.
- If the Atlas cluster changes shard hosts or replica set name, update `MONGODB_URI` in `.env`; SRV discovery is not usable on this setup.

## Gotchas

- Express 5, not 4: rejected promises from async handlers are forwarded to error middleware, and route path syntax changed (e.g. wildcards use `/*splat`, not `*`).
- The Next.js client proxies job creation/updates and application creation to this API. Run both services with `npm run dev` from the workspace root.
