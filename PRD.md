# Video UGC Marketplace — MVP Product Requirements Document (PRD)

**Working name:** ClipMarket (provisional)  
**Document version:** 1.0  
**Product type:** Two-sided video review / UGC marketplace  
**Objective:** Build and deploy a real 0→1 MVP where consumers submit product-review videos, an admin moderates them, brands discover approved videos, pay for usage rights, and access purchased content.  
**Scope principle:** Build the core marketplace loop—not a full-featured platform.

> This is an independent product prototype inspired by the video UGC marketplace category. Use original branding, demo products, and videos you own or have permission to use. Do not copy RecoFeed’s proprietary UI, assets, or content.

---

## 1. Product Overview

### Problem

Brands need authentic product videos for marketing and product pages. Consumers create useful reviews but often lack a simple path to submit them and earn money. A marketplace can connect approved review content with brand buyers through clear licensing and a straightforward purchase process.

### Solution

A web marketplace where:

1. Consumers submit product-review videos.
2. Admin reviews and approves or rejects submissions.
3. Brands browse approved videos.
4. Brands purchase a clearly defined digital usage license.
5. Verified payment unlocks the purchased video in the buyer’s library.

### MVP value proposition

**“Discover authentic product videos, purchase usage rights, and access your licensed content in one place.”**

---

## 2. Goals and Success Criteria

### Goals

- Support three roles: **Consumer, Brand Buyer, Admin**.
- Implement registration/login, video submission, moderation, marketplace browsing, checkout, verified payment, purchase history, and protected purchased-content access.
- Integrate a payment gateway with test mode and a documented path to live payments.
- Deploy using Vercel, Render, MongoDB Atlas, and Cloudinary.
- Deliver a product that can be demonstrated end-to-end to a founder or hiring team.

### MVP success criteria

- Consumer can submit a video and see its moderation status.
- Admin can approve a pending video; it then appears in the marketplace.
- Brand can browse approved videos, open a detail page, and start checkout.
- A successful gateway payment creates exactly one confirmed purchase and grants access.
- Failed, cancelled, or unverified payments never grant access.
- Brand can see purchased videos in its library and access media according to the license.
- Protected endpoints enforce role, ownership, and purchase checks server-side.

### Explicitly out of scope

- AI sentiment analysis, transcription, auto-tagging, recommendations, or analytics.
- Automated consumer payouts, wallet, tax calculation, or split payments.
- Subscriptions, coupons, multi-currency, bidding, chat, social feeds, mobile apps, and advanced CRM.
- Self-service brand verification, enterprise teams, multiple seats, or complex license templates.
- DRM, watermarking, custom video streaming infrastructure, or production-scale moderation.

---

## 3. User Roles

| Role        | Can do                                                                                                                      | Cannot do                                                                                |
| ----------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Consumer    | Register/login, upload a review video, edit own pending submission, view own statuses and rejection feedback                | Approve videos, access other consumers’ private submissions, use brand purchase features |
| Brand Buyer | Register/login, browse approved videos, view listing details, purchase usage license, access purchased library, view orders | Upload consumer videos, approve content, access paid videos before purchase              |
| Admin       | Review pending submissions, approve/reject, add rejection reason, manage basic listings/users if needed                     | Admin role must not be selectable through public signup                                  |

Admin accounts should be created through a seed script or protected bootstrap process.

---

## 4. Core User Journeys

### 4.1 Consumer journey

1. Register/sign in and open Consumer Dashboard.
2. Submit product name/category, review title, short description, optional rating, video file, and rights/consent confirmation.
3. Upload video to Cloudinary using a secure server-generated upload signature or controlled backend upload flow.
4. Submission enters **Pending Review**.
5. Consumer sees submission status.
6. Admin approves or rejects. Approved content becomes discoverable; rejected content shows the reason.

### 4.2 Brand Buyer journey

1. Register/login as Brand Buyer and complete a minimal brand profile.
2. Browse approved videos; filter by product/category.
3. Open detail page with preview, metadata, price, license summary, and purchase CTA.
4. Backend creates a checkout order using listing price stored in MongoDB.
5. Complete payment through Razorpay Checkout.
6. Backend verifies payment signature and/or receives a verified webhook.
7. Purchase/license is recorded idempotently.
8. Buyer sees purchased video in **My Library** and accesses permitted media.

### 4.3 Admin journey

1. Sign in using seeded admin account.
2. Review pending submission metadata and video preview.
3. Approve or reject with reason.
4. Record moderator ID and timestamp.
5. Approved listings become available to marketplace queries; pending/rejected listings remain hidden.

---

## 5. MVP Pages and Screens

| Page               | Main requirements                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Landing page       | Product value statement, Browse Videos, Join as Consumer, Join as Brand, simple trust/license explanation                           |
| Auth               | Register/login, role selection (Consumer or Brand), validation, secure password hashing                                             |
| Marketplace        | Approved video cards, thumbnail, title, product/category, creator display name, price, basic search/category filter, pagination     |
| Video detail       | Preview/thumbnail, review description, product metadata, license summary, price, Buy button; do not expose gated original media URL |
| Consumer dashboard | Upload form, own submissions, status badges Pending/Approved/Rejected, rejection note, edit/delete own pending items                |
| Brand dashboard    | Brand profile, My Library, purchase history, purchased video details and permitted access                                           |
| Checkout result    | Payment pending/success/failure/cancel states, confirmation reference, retry action                                                 |
| Admin moderation   | Pending queue, preview, approve/reject, required rejection reason, status and timestamps                                            |

Every async screen should have loading, empty, error, success, and retry states.

---

## 6. Functional Requirements

### 6.1 Authentication and authorization

- Register with name, email, password, and role (`consumer` or `brand`).
- Admin role cannot be selected through public signup.
- Hash passwords using bcrypt; never store plaintext passwords.
- Issue JWT in a secure HttpOnly cookie where feasible; configure SameSite, Secure in production, expiry, and logout behavior.
- Protect API routes with authentication and role middleware.
- Check resource ownership on every user-specific endpoint.
- Validate request bodies, query parameters, and upload metadata with Zod.

### 6.2 Video submission and moderation

- Accept formats such as MP4, MOV, and WebM.
- Suggested MVP limits: **150 MB max file size** and **120 seconds max duration**; adjust based on Cloudinary plan and demo needs.
- Upload to Cloudinary using signed upload or backend-controlled upload.
- Save asset ID, playback/thumbnail metadata, duration, and review details.
- Submission status enum: `pending`, `approved`, `rejected`.
- Only approved videos are returned by public marketplace APIs.
- Admin actions record reviewer ID, decision, reason, and timestamp.

### 6.3 Marketplace and licensing

- Each approved listing has a fixed price in INR and a concise usage license.
- Example license: “Use on the buyer’s product page and owned social channels for 12 months.”
- Display license terms before checkout.
- Store accepted license version/summary on the purchase record.
- MVP supports one non-exclusive license tier.
- Prevent a buyer from purchasing the same listing twice unless renewal is explicitly supported.
- “Purchase” means acquiring the defined license—not automatically acquiring ownership or unlimited rights to the video.

### 6.4 Payment and order handling

**Recommended gateway:** Razorpay for an India-first MVP. Start in Test Mode; live mode requires merchant account approval, live keys, and a configured live webhook.

Required flow:

1. Frontend requests checkout for a listing.
2. Backend fetches listing and price from MongoDB; never trust a price supplied by the browser.
3. Backend creates a Razorpay order and persists a local order record.
4. Frontend opens Razorpay Checkout using the public key ID and server-returned order details.
5. On checkout response, backend verifies the payment signature using the secret key.
6. Gateway webhook is verified using the webhook secret and exact raw request body.
7. Payment/order state is reconciled; purchase/license is granted only after verified successful/captured payment.
8. Buyer library reads persisted purchase state from the API.

Requirements:

- Idempotency: gateway payment ID unique; purchase key unique for buyer + listing; webhook retries must not duplicate records.
- Pending, failed, cancelled, or unverified payments do not unlock content.
- Persist gateway order/payment references, amount, currency, status, timestamps, and safe failure metadata.
- Never store card, bank, or UPI instrument details.
- Handle success, failure, checkout close/cancel, delayed webhook, duplicate webhook, refresh on success page, and retry.
- The frontend callback alone is not proof of payment; backend verification and webhook reconciliation are mandatory.

### 6.5 Purchased content access

- Buyer library API returns only listings purchased by the authenticated buyer.
- On playback/download request, backend checks purchase and license state.
- Backend returns a short-lived signed Cloudinary URL or approved protected delivery method.
- Do not expose permanent gated asset URLs in public listing responses.
- Signed URLs can be shared while valid; MVP access control is not DRM. State this limitation in product/legal copy.

---

## 7. Product Rules and Edge Cases

| Scenario                               | Expected behavior                                                             |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| Pending/rejected video                 | Hidden from public marketplace; visible only to consumer/admin                |
| Payment failed or cancelled            | No purchase/license; show retry; listing remains available                    |
| Browser closes after payment           | Verified webhook can confirm order; buyer can refresh library                 |
| Webhook arrives twice                  | Idempotent processing; one purchase record only                               |
| Checkout success but signature invalid | Do not grant access; reconcile via webhook or admin review                    |
| Buyer tries another buyer’s library    | Return 403/404; no media URL                                                  |
| Consumer edits approved video          | Disallow or return it to pending moderation                                   |
| Cloudinary upload fails                | Do not create valid submission; show retry and clean orphan asset if possible |
| Listing unavailable during checkout    | Backend rejects order creation                                                |
| Duplicate checkout click               | Disable button and/or safely handle duplicate requests server-side            |

---

## 8. MongoDB Data Model (Mongoose)

### Minimum collections

| Collection                    | Important fields / indexes                                                                                                                                                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `users`                       | `name`, normalized `email` (unique), `passwordHash`, `role: consumer\|brand\|admin`, `isActive`, timestamps                                                                                                                                                                                            |
| `brands`                      | `userId` (unique ref), `brandName`, `slug` (unique), `website`, `industry`, `description`, `logoUrl`, timestamps                                                                                                                                                                                       |
| `videoReviews`                | `consumerId`, `productName`, `category`, `title`, `description`, `rating`, `cloudinaryPublicId`, `secureUrl`, `thumbnailUrl`, `durationSeconds`, `status`, `pricePaise`, `currency`, `licenseVersion`, `rejectionReason`, `reviewedBy`, `reviewedAt`, timestamps; indexes on status/category/createdAt |
| `orders`                      | `buyerId`, `listingId`, `gateway`, `gatewayOrderId` (unique), `amountPaise`, `currency`, `status: created\|payment_pending\|paid\|failed\|cancelled\|refunded`, timestamps                                                                                                                             |
| `payments`                    | `orderId`, `gatewayPaymentId` (unique), `signatureVerified`, `amountPaise`, `currency`, `status`, `capturedAt`, `webhookEventId` (unique where available), safe metadata, timestamps                                                                                                                   |
| `purchases`                   | `buyerId`, `listingId`, `orderId` (unique), `paymentId`, `licenseVersion`, `licenseGrantedAt`, optional `licenseExpiresAt`, timestamps; unique `buyerId + listingId` for one-time purchase                                                                                                             |
| `webhookEvents` (recommended) | `gatewayEventId` (unique), `eventType`, `processedAt`, `processingStatus`; supports deduplication and audit                                                                                                                                                                                            |

### Money representation

Store INR as integer paise, never floating point. Example: ₹499 = `49900` paise. Store currency as ISO code such as `INR`.

### Relationships

- Consumer user → many video reviews.
- Brand user → one brand profile.
- Brand buyer → many orders and purchases.
- Video review → many purchase records over time if multiple brands can license it.
- Order → payment attempt(s).
- Confirmed payment → one purchase/license grant.

For MVP, store license terms/version directly on Purchase. A separate License collection is unnecessary initially.

---

## 9. Suggested REST API

Base path: `/api/v1`

| Method & endpoint                        | Purpose / access                                                |
| ---------------------------------------- | --------------------------------------------------------------- |
| `POST /auth/register`                    | Create Consumer or Brand user; public                           |
| `POST /auth/login`                       | Authenticate and set session cookie; public                     |
| `POST /auth/logout`                      | Clear session; authenticated                                    |
| `GET /auth/me`                           | Current user and role; authenticated                            |
| `GET /marketplace/videos`                | Approved listings with filters/pagination; public               |
| `GET /marketplace/videos/:id`            | Listing detail; public, gated media hidden                      |
| `POST /consumer/videos/upload-signature` | Return signed Cloudinary upload parameters; Consumer            |
| `POST /consumer/videos`                  | Create pending submission after upload; Consumer                |
| `GET /consumer/videos/mine`              | Own submissions/status; Consumer                                |
| `PATCH /consumer/videos/:id`             | Edit own pending submission; Consumer                           |
| `GET /admin/videos/pending`              | Moderation queue; Admin                                         |
| `PATCH /admin/videos/:id/review`         | Approve/reject with reason; Admin                               |
| `POST /payments/checkout/:listingId`     | Create server-side Razorpay order; Brand Buyer                  |
| `POST /payments/verify`                  | Verify checkout signature and update payment/order; Brand Buyer |
| `POST /payments/webhook/razorpay`        | Verify gateway webhook and reconcile idempotently; gateway      |
| `GET /brand/library`                     | Purchased listings; Brand Buyer                                 |
| `GET /brand/orders`                      | Order/payment history; Brand Buyer                              |
| `GET /brand/library/:purchaseId/access`  | Check purchase and issue short-lived media URL; Brand Buyer     |

---

## 10. Technical Architecture and Stack

| Layer            | Technology / responsibility                                                                   |
| ---------------- | --------------------------------------------------------------------------------------------- |
| Frontend         | React + TypeScript + Vite                                                                     |
| UI               | Tailwind CSS + shadcn/ui                                                                      |
| Routing          | React Router                                                                                  |
| Server state     | TanStack Query                                                                                |
| Client/UI state  | Zustand for small shared UI state; avoid duplicating server data                              |
| Forms            | React Hook Form + Zod                                                                         |
| Backend          | Node.js + Express + TypeScript                                                                |
| Database         | MongoDB Atlas + Mongoose                                                                      |
| Auth             | JWT + bcrypt; prefer HttpOnly cookie session transport                                        |
| Video storage    | Cloudinary; signed uploads, thumbnails, protected delivery where supported                    |
| Payment          | Razorpay Checkout, server-side order creation, signature verification, webhook reconciliation |
| Frontend hosting | Vercel                                                                                        |
| Backend hosting  | Render                                                                                        |
| Operations       | Structured logs, health endpoint, error handling, rate limiting, CORS allowlist               |

### High-level flow

Consumer upload → Cloudinary → API stores pending video metadata in MongoDB → Admin approves → marketplace returns approved listing → Brand creates checkout order via API → Razorpay payment → signature verification + webhook → backend confirms payment idempotently → purchase/license saved → Brand library checks ownership → backend issues protected media access.

### Important implementation notes

- Never expose Razorpay secret key, JWT secret, Cloudinary API secret, or webhook secret in frontend variables.
- Vite variables prefixed `VITE_` are client-exposed. Only public gateway key ID and safe client config belong there.
- Verify Razorpay webhook using the exact raw body; configure raw-body handling for that route before JSON parsing, following gateway documentation.
- Model payment as a state machine; checkout success callback is not final proof.
- Use MongoDB transactions where supported; otherwise rely on idempotent writes and unique indexes to make retries safe.
- Keep a health endpoint and use environment-based configuration for local, test, and production environments.

---

## 11. UX Requirements

- Responsive desktop-first marketplace with mobile-friendly layout.
- Clear role-based navigation and status badges.
- Video cards load thumbnails; do not autoplay full videos in listing grids.
- Show price, license scope, and post-purchase access details before checkout.
- Provide loading, empty, error, success, and retry states for async operations.
- Disable checkout while creating an order; guard against repeated clicks.
- After payment, show order reference and link to My Library.
- Admin moderation UI should be fast: queue, preview, approve, reject, reason.
- Never rely only on a toast for purchase confirmation; persisted order state must be available after refresh.

---

## 12. Security, Privacy, and Compliance Basics

- Collect only necessary personal data.
- Provide privacy policy, terms, content license, and uploader consent.
- Uploader confirms they own or have permission to submit the video and that product claims are truthful.
- Use bcrypt, secure cookies, HTTPS, CORS allowlist, rate limiting, validation, and safe errors.
- Enforce role and ownership checks server-side.
- Gateway handles payment instruments; do not store card/bank details.
- Define a takedown/contact process for rights disputes and a refund/cancellation policy before live launch.
- Use synthetic/demo content or videos with explicit permission; do not scrape or republish third-party videos.
- Before live payments, review gateway merchant requirements, tax/invoicing obligations, consumer terms, and licensing terms with qualified professionals.

---

## 13. Build Plan: 0 → 1

Build in vertical slices so every milestone is testable. Implement payment early enough to expose gateway and webhook integration risks.

| Milestone                 | Deliverable                                                                                            | Done when                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| M0 — Setup                | Client/server projects, lint/format, env examples, Atlas connection, health route, deployment skeleton | Frontend loads, API health works, DB connection confirmed                          |
| M1 — Auth & roles         | Register/login/logout/me, Consumer/Brand roles, admin seed, protected routes                           | Role restrictions and ownership checks pass                                        |
| M2 — Video submissions    | Cloudinary signed upload, pending listing, consumer dashboard/status                                   | Consumer uploads a real video and sees pending state                               |
| M3 — Admin moderation     | Pending queue, approve/reject, public marketplace query                                                | Approved listing appears; pending/rejected remain hidden                           |
| M4 — Brand marketplace    | Browse, filter, detail page, price/license summary                                                     | Brand can select listing and understand purchase terms                             |
| M5 — Payment test mode    | Server order, Checkout, signature verification, webhook, persisted order/payment/purchase              | Test payment confirms once; failed/cancelled payment never unlocks                 |
| M6 — Buyer library        | Purchased list, protected media access, order history                                                  | Only buyer with verified purchase gets access                                      |
| M7 — Production hardening | Deploy, env vars, CORS, rate limits, webhook logs, error states, smoke tests                           | Production URLs work; webhook reaches backend; checks pass                         |
| M8 — Live payments        | Live credentials/webhook, controlled low-value transaction, refund/settlement check                    | Merchant approved; actual payment reconciles; settlement/refund process understood |

### Suggested demo dataset

- One admin account created through seed/protected bootstrap.
- Two consumer accounts and two brand buyer accounts.
- Five to eight original or permissioned videos across three categories.
- At least three approved listings and two pending/rejected examples.
- One low-priced test listing for gateway test mode.
- Do not charge real users until merchant setup, legal terms, and support process are ready.

---

## 14. Acceptance Test Checklist

- [ ] Consumer and brand signup work; admin cannot be selected publicly.
- [ ] Invalid credentials and duplicate email return safe validation errors.
- [ ] Consumer cannot edit another consumer’s submission.
- [ ] Brand cannot access pending or rejected videos.
- [ ] Admin can approve/reject; rejection requires a reason.
- [ ] Marketplace lists only approved videos; pagination/filtering works.
- [ ] Checkout amount is calculated server-side from listing data.
- [ ] Test payment success creates one paid order, one payment record, and one purchase.
- [ ] Failed/cancelled/unverified checkout never creates a license.
- [ ] Duplicate webhook and repeated verify calls do not duplicate purchases.
- [ ] Buyer library returns only that buyer’s purchases.
- [ ] Buyer cannot fetch another buyer’s protected media URL.
- [ ] Payment page refresh/revisit shows persisted order state.
- [ ] Frontend/backend work on production URLs; secrets are absent from client bundle.
- [ ] Privacy, terms, license, refund/takedown contact, and upload consent are accessible.

---

## 15. Launch Definition and Risks

### Demo-ready

Core flows work with gateway test mode and original demo videos; role separation and protected access are functional.

### Live-payment-ready

- Merchant account approved.
- Live keys configured safely.
- Webhook signature verified.
- Real payment reconciles to a database record.
- Buyer receives licensed access.
- Refund and settlement process is understood.
- Public legal/support pages are in place.

| Risk                       | Mitigation                                                                                          |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| Payment callback spoofing  | Server-side signature verification, webhook verification, never unlock from frontend callback alone |
| Webhook delay or duplicate | Idempotent reconciliation, unique gateway IDs, order status polling                                 |
| Video link sharing         | Short-lived signed access, explicit license; acknowledge no DRM                                     |
| Upload abuse/cost          | File size/duration limits, signed uploads, rate limits, moderation, provider quota monitoring       |
| Rights/legal disputes      | Uploader consent, clear license, takedown workflow, authorized demo content                         |
| Render cold starts/sleep   | Check current plan behavior; account for demo delay or use always-on hosting                        |

---

## 16. Recommended MVP Cut Line

If time is tight, **do not remove payment verification or access control**.

Remove these first:

- Advanced search
- Consumer earnings wallet/payouts
- Analytics
- Brand verification
- Widget builder
- AI features
- Complex licensing options

The essential product is a moderated video marketplace with a real checkout and verified purchase granting licensed access.

---

## Appendix A — Suggested Repository Layout

```text
clipmarket/
├── client/
│   └── src/
│       ├── app/
│       ├── routes/
│       ├── components/ui/
│       ├── features/
│       │   ├── auth/
│       │   ├── marketplace/
│       │   ├── submissions/
│       │   ├── checkout/
│       │   ├── library/
│       │   └── admin/
│       ├── lib/
│       ├── stores/
│       ├── hooks/
│       └── schemas/
├── server/
│   └── src/
│       ├── config/
│       ├── models/
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       ├── middleware/
│       ├── validators/
│       ├── utils/
│       ├── webhooks/
│       └── tests/
└── README.md
```

## Appendix B — Environment Variables (names only)

### Client

```env
VITE_API_BASE_URL=
VITE_RAZORPAY_KEY_ID=
```

### Server

```env
NODE_ENV=
PORT=
MONGODB_URI=
JWT_SECRET=
JWT_EXPIRES_IN=
CLIENT_ORIGIN=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

Never commit real secrets to Git. Keep `.env.example` values fake and configure production secrets in Vercel/Render dashboards.

---

**Document note:** This PRD defines product behavior and implementation acceptance criteria. Gateway setup, live account approval, legal review, and production security checks remain deployment prerequisites.
