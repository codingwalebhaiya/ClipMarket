# clipmarket

## Purpose

Build a small, deployable video UGC marketplace MVP inspired by the product category—not a full enterprise platform. The essential user loop is:

**Consumer submits video → Admin approves → Brand discovers listing → Brand pays → Backend verifies payment → Purchase grants licensed access.**

Do not add features outside this document unless the product owner explicitly asks.

## Product Scope

### Roles

- `consumer`: submits and manages their own pending video reviews.
- `brand`: browses approved listings, purchases usage licenses, and accesses their own library/orders.
- `admin`: moderates submitted videos and manages basic demo content.

Admin must never be selectable during public signup.

### MVP features

1. Email/password registration and login.
2. JWT authentication using secure HttpOnly cookies where feasible.
3. Consumer video submission using Cloudinary.
4. Admin approve/reject moderation.
5. Public marketplace of approved videos.
6. Listing detail page with price and license terms.
7. Razorpay Checkout with backend order creation.
8. Payment signature verification and verified webhook reconciliation.
9. Purchase persistence and buyer-only library.
10. Protected video access using short-lived signed URLs where supported.
11. Deployment to Vercel (frontend), Render (backend), MongoDB Atlas, Cloudinary.

### Out of scope

- AI features, sentiment analysis, transcription, recommendations.
- Consumer wallet, automatic payouts, revenue sharing, split payments.
- Subscription plans, coupons, multi-currency, complex refunds.
- Chat, social feed, mobile app, enterprise teams, widget builder, advanced analytics.
- DRM or guaranteed prevention of video link copying.

## Required Stack

- Frontend: React, TypeScript, Vite
- Styling: Tailwind CSS, shadcn/ui
- Routing: React Router
- Server state: TanStack Query
- Client/UI state: Zustand only for small shared UI state; do not duplicate API cache
- Forms: React Hook Form + Zod
- Backend: Node.js, Express, TypeScript
- Database: MongoDB Atlas + Mongoose
- Auth: JWT + bcrypt
- Video: Cloudinary
- Payment: Razorpay
- Hosting: Vercel + Render

## Engineering Principles

- TypeScript strict mode; avoid `any`. If unavoidable, isolate it and document why.
- Keep controllers thin. Put business logic in services.
- Validate all untrusted input with Zod at API boundaries.
- Enforce role, ownership, purchase, and license checks on the server.
- Never trust client-supplied role, price, payment status, purchase status, or media access entitlement.
- Use integer paise for INR amounts, never floating point.
- Use unique indexes and idempotent service logic for payment/webhook processing.
- Use consistent API responses and safe error messages; never expose stack traces or secrets.
- Do not log passwords, JWTs, payment secrets, card/bank details, or signed media URLs.
- Never commit secrets. Maintain `.env.example` with placeholders.
- Use accessible semantic HTML, keyboard navigation, and responsive UI.
- Add loading, empty, error, success, and retry states.
- Do not claim an operation succeeded until the backend confirms it.
- Use original/demo content or assets the project has permission to use.

## Architecture

### Frontend

Organize by features:

- `features/auth`
- `features/marketplace`
- `features/submissions`
- `features/checkout`
- `features/library`
- `features/admin`

Use React Router for page routing, TanStack Query for API data and mutations, RHF + Zod for forms, shadcn/ui for consistent primitives. Zustand is not a replacement for TanStack Query.

### Backend

Suggested layers:

- `routes`: URL/method mapping
- `controllers`: HTTP request/response handling
- `services`: business rules, database orchestration, payment logic
- `models`: Mongoose schemas/indexes
- `middleware`: auth, role checks, rate limits, error handling
- `validators`: Zod schemas
- `webhooks`: gateway webhook handlers
- `config`: environment and provider setup

## API Rules

- Prefix APIs with `/api/v1`.
- Use correct HTTP status codes.
- Public marketplace endpoints return only approved listings and omit gated asset identifiers/URLs.
- Consumer endpoints only return or mutate resources owned by the authenticated consumer.
- Brand library/order endpoints only return records belonging to the authenticated buyer.
- Admin endpoints require `admin` role.
- Payment endpoints require authenticated `brand` role except the gateway webhook endpoint.
- Webhook endpoint is public-facing but must authenticate the gateway cryptographically.
- Add pagination to listing and moderation endpoints; cap page size.
- Use server-side price lookup when creating checkout orders.

## Payment Rules — Non-Negotiable

1. Backend creates Razorpay order using database price.
2. Frontend uses only public Razorpay key ID.
3. Backend verifies checkout signature using secret key.
4. Webhook signature is verified using webhook secret and exact raw request body.
5. Only verified/captured payment grants purchase/license access.
6. Browser redirect or client callback alone never grants access.
7. Duplicate webhook, verify call, or checkout retry must not create duplicate purchase.
8. Persist order/payment state and reconcile delayed webhooks.
9. Never store payment instrument details.
10. Keep test and live credentials separate.

## Definition of Done

A feature is done when:

- Its user flow works from UI to API to database.
- Inputs are validated and failures are handled.
- Role/ownership checks are implemented server-side.
- Loading, empty, success, and error UI states exist.
- No secrets or private data are exposed.
- Relevant tests or a reproducible manual test checklist pass.
- It works in local environment and is deployable with documented environment variables.

## Agent Workflow

Before coding:

1. Read `PRD.md`, `frontend_design.md`, `database_design.md`, and `secure_payment.md`.
2. Inspect existing files and conventions; do not overwrite working code without understanding it.
3. Identify the smallest vertical slice and list affected files.
4. Confirm requirements and edge cases against the PRD.

While coding:

1. Implement one feature slice at a time.
2. Prefer small, reviewable changes.
3. Reuse existing components/utilities.
4. Do not create duplicate schemas, API clients, or auth logic.
5. Add tests or clear verification steps.
6. Update docs/env examples when config or behavior changes.

After coding:

1. Run lint, typecheck, tests, and build where configured.
2. Report what changed, files touched, commands run, and any failures.
3. Do not claim tests passed if they were not run.
4. Do not silently expand scope or add mock payment success in production code.

## Suggested Delivery Order

1. Project skeleton, DB connection, health endpoint, deployment placeholders.
2. Auth and role middleware.
3. Cloudinary upload + consumer submissions.
4. Admin moderation.
5. Approved marketplace + listing detail.
6. Razorpay test checkout, verification, webhook, idempotent purchase.
7. Buyer library + protected media access.
8. Production hardening and live payment readiness.

## Security Review Checklist

- [ ] Admin role cannot be assigned through public signup.
- [ ] Passwords are bcrypt-hashed.
- [ ] JWT cookie is HttpOnly, Secure in production, and SameSite configured.
- [ ] CORS uses explicit production frontend origin(s).
- [ ] API inputs validated; rate limits on auth/payment/upload-signature routes.
- [ ] Consumer and brand ownership checks are tested.
- [ ] Public listing API hides protected media URL/public ID as appropriate.
- [ ] Payment signature and webhook signature verification implemented.
- [ ] Payment records and purchase grants are idempotent.
- [ ] Secrets are backend-only and absent from frontend bundle/logs.
- [ ] Upload limits and content permission confirmation exist.
      """
