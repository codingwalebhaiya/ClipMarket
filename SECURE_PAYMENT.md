# ClipMarket Razorpay Integration

## 1. Purpose and Security Objective

Implement a real payment flow for a video-review marketplace:

**Brand selects listing → backend creates order → Razorpay Checkout → backend verifies payment → webhook reconciles gateway state → purchase/license is granted → buyer accesses content.**

The main security requirement is:

> A user must never receive licensed video access based only on a frontend success message, redirect, or client-supplied payment status.

This document describes integration behavior and engineering controls. It is not legal, tax, or payment-provider approval advice.

## 2. Gateway and Environments

Recommended gateway for an India-first MVP: **Razorpay**.

Use two isolated environments:

### Test mode

- Test key ID and secret.
- Test webhook secret.
- Gateway test payments only.
- Use this to implement and verify success/failure/cancel and webhook behavior.

### Live mode

- Requires merchant account approval and live credentials.
- Configure live API keys and a live webhook endpoint.
- Test a controlled low-value payment and confirm gateway status, database state, settlement/refund process, and buyer access before opening to users.

Never mix test and live credentials or orders.

## 3. Secret Handling

Backend-only secrets:

- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`
- `JWT_SECRET`
- `CLOUDINARY_API_SECRET`

Frontend may use:

- `VITE_RAZORPAY_KEY_ID` (public key ID only)
- `VITE_API_BASE_URL`

Important:

- Any Vite variable prefixed `VITE_` is exposed in the browser bundle.
- Do not put secret keys in frontend env files, source code, logs, screenshots, or Git.
- Configure production secrets in Render environment settings.
- Use fake values in `.env.example`.
- Rotate a secret immediately if it is exposed.

## 4. Checkout Flow

### Step 1 — User initiates purchase

Frontend sends:

```http
POST /api/v1/payments/checkout/:listingId
Cookie: session
```

No amount, role, or license should be accepted as authoritative from the client.

### Step 2 — Backend validates and creates order

Backend must:

1. Authenticate user.
2. Require `brand` role.
3. Fetch listing by ID from MongoDB.
4. Require listing status `approved`.
5. Check listing is purchasable and buyer has not already purchased it.
6. Read `pricePaise` and license terms from database.
7. Validate price is positive and currency is supported.
8. Create Razorpay order with amount in paise and currency INR.
9. Save local order with gateway order ID, buyer ID, listing ID, amount, currency, and license snapshot.
10. Return only checkout-safe fields: public key ID, gateway order ID, amount, currency, local order ID, and listing display details.

Never trust browser-calculated price or user ID.

### Step 3 — Frontend opens Razorpay Checkout

- Load Razorpay Checkout using provider-supported integration.
- Pass server-returned order ID and amount.
- Show listing title, buyer context, and amount clearly.
- Disable button while checkout/order creation is in progress.
- Treat checkout callback as a signal to ask the backend to verify—not as proof of payment.

### Step 4 — Backend verifies checkout signature

Frontend sends gateway callback fields to:

```http
POST /api/v1/payments/verify
Cookie: session
Content-Type: application/json
```

Backend:

1. Authenticates the buyer.
2. Loads local order and verifies it belongs to this buyer.
3. Confirms gateway order ID matches the local order.
4. Verifies Razorpay payment signature using server-side secret and the provider’s documented signature formula/SDK.
5. Fetches or reconciles payment status where necessary.
6. Checks amount and currency match the persisted order.
7. Does not grant access if payment is merely authorized/pending and capture is required.
8. Calls an idempotent payment confirmation service.
9. Returns persisted order status; client should refetch library/order data.

Do not implement signature verification with a guessed formula. Follow current Razorpay documentation/SDK exactly.

## 5. Webhook Verification and Reconciliation

Endpoint:

```http
POST /api/v1/payments/webhook/razorpay
```

### Webhook requirements

- No user session required; gateway calls it server-to-server.
- Verify webhook signature using the configured webhook secret.
- Use the exact raw request body required by Razorpay verification.
- Configure raw-body handling correctly for this route; do not parse and reserialize JSON before signature verification.
- Reject invalid signatures.
- Validate event type and referenced order/payment IDs.
- Check amount and currency against local order.
- Deduplicate event/payment processing using unique indexes and idempotent service logic.
- Return an appropriate successful response only after safely recording/processing the event; avoid repeatedly failing a valid event due to transient downstream issues without a retry/reconciliation plan.

### Webhook as source of truth

- Browser callback can be lost or spoofed.
- User may close the tab after payment.
- Webhook may arrive later or more than once.
- Backend must persist payment status and let the buyer retrieve it later.
- If callback and webhook arrive in either order, both should safely converge to the same final state.

## 6. Idempotent Purchase Grant

Create one service with a clear responsibility, for example:

```ts
confirmPaymentAndGrantPurchase({
  localOrderId,
  gatewayPaymentId,
  verifiedAmountPaise,
  currency,
  source: "checkout_verify" | "webhook",
});
```

It must:

1. Load local order.
2. Validate order belongs to the payment.
3. Validate amount and currency.
4. Require trusted verified/captured gateway state.
5. Upsert or create payment record using unique gateway payment ID.
6. Mark order paid only if state is valid.
7. Create purchase/license using unique order ID and buyer+listing constraint.
8. Return existing purchase if already granted.
9. Avoid duplicate grants if the service runs concurrently or is retried.

Use a MongoDB transaction where supported. Otherwise use unique indexes, atomic updates, and safe reconciliation of partial writes.

## 7. Payment State and UI Behavior

Possible local order states:

- `created`
- `payment_pending`
- `paid`
- `failed`
- `cancelled`
- `refunded`

Possible payment states:

- `created`
- `authorized`
- `captured`
- `failed`
- `unverified`
- `refunded`

### UI behavior

| State                  | UI                                                            | Access                               |
| ---------------------- | ------------------------------------------------------------- | ------------------------------------ |
| Created / pending      | “Waiting for payment confirmation”; poll/refetch order status | No                                   |
| Verified/captured/paid | “Payment confirmed”; show order reference and library CTA     | Yes                                  |
| Failed                 | Show safe failure message and retry                           | No                                   |
| Cancelled              | Show checkout cancelled and retry option                      | No                                   |
| Unverified             | “We’re checking your payment”; support/reconciliation path    | No                                   |
| Refunded               | Show refund status and explain license/access policy          | Follow explicit refund/license rules |

Never show “Payment successful” until backend reports verified paid state.

## 8. Access Control After Purchase

Protected endpoint:

```http
GET /api/v1/brand/library/:purchaseId/access
Cookie: session
```

Backend checks:

- Authenticated user has `brand` role.
- Purchase belongs to this buyer.
- Order/payment is verified and paid/captured.
- License is active and not expired/revoked.
- Listing/media asset still exists and is permitted for access.

Then return a short-lived signed Cloudinary URL or other provider-supported protected media access.

Do not:

- Put permanent gated media URL in public marketplace response.
- Store signed media URL permanently in database or localStorage.
- Assume video URL secrecy alone is access control.
- Claim the MVP prevents downloads or link sharing; it is not DRM.

## 9. Refunds and Disputes — MVP Policy

- Do not implement an automated refund dashboard in the first MVP.
- Define a manual support/refund procedure before live launch.
- If a refund is issued, reconcile it through verified gateway status/event and update local records.
- Define whether refund revokes license and content access; implement that policy consistently.
- Keep order/payment records for audit and support.
- Provide contact/takedown route for content rights disputes.

## 10. Failure and Abuse Cases

| Case                                        | Required behavior                                                               |
| ------------------------------------------- | ------------------------------------------------------------------------------- |
| Browser sends fake success                  | Signature/status verification fails; no purchase                                |
| Amount altered in frontend                  | Backend uses persisted order amount; mismatch rejected                          |
| Payment for another order                   | Buyer/order/payment ownership mismatch rejected                                 |
| Payment signature invalid                   | Mark unverified or reject; no access                                            |
| Webhook signature invalid                   | Reject webhook; do not update entitlement                                       |
| Duplicate webhook                           | Deduplicate; one payment/purchase grant                                         |
| Verify endpoint called repeatedly           | Idempotent; return persisted state                                              |
| User closes checkout after payment          | Webhook reconciles; order/library reflects state later                          |
| Webhook arrives before browser verification | Webhook safely confirms; later verify returns persisted state                   |
| Payment authorized but not captured         | No access unless product/provider flow explicitly treats it as captured/settled |
| Gateway unavailable                         | Show pending/retry safely; do not fabricate success                             |
| Listing price changes after order           | Existing order uses its persisted amount/license snapshot                       |
| User attempts another buyer’s purchase ID   | 403/404; no media URL                                                           |
| Refund after purchase                       | Update payment/order/license according to documented policy                     |

## 11. Logging and Monitoring

Log:

- Local order ID
- Gateway order/payment IDs
- Event type
- Verification outcome
- Amount/currency
- Processing duration
- Safe error code
- Idempotency/reconciliation result

Never log:

- API secret or webhook secret
- JWT/cookie values
- Card, bank, UPI PIN, or payment instrument data
- Full signed media URLs
- Unredacted personal information unnecessarily

Add:

- Health endpoint
- Structured backend logs
- Alerts/manual review for order paid but purchase missing
- Periodic reconciliation process or admin support procedure for stuck pending orders

## 12. Live Launch Checklist

- [ ] Merchant account approved for live payments.
- [ ] Live API key ID/secret configured in Render.
- [ ] Live webhook secret configured separately.
- [ ] Webhook URL registered in gateway dashboard.
- [ ] Webhook signature verified against exact raw body.
- [ ] Test success, failure, cancellation, delayed webhook, duplicate webhook.
- [ ] Test payment amount cannot be changed by client.
- [ ] Test duplicate checkout/verification does not duplicate purchase.
- [ ] Test buyer cannot access another buyer’s library.
- [ ] Test signed media access expires and is issued only after purchase.
- [ ] Real low-value payment reconciles with gateway and database.
- [ ] Refund/settlement/support process understood.
- [ ] Terms, privacy policy, license, refund policy, and rights/takedown contact published.
- [ ] Secrets not present in Git or frontend bundle.
- [ ] Production logs and error handling reviewed.

## 13. References

Use current official Razorpay documentation for:

- Standard Checkout integration
- Orders API and amount/currency format
- Checkout payment signature verification
- Webhook signature verification and raw body requirements
- Payment capture and webhook event definitions
- Refunds and payment status reconciliation

Provider APIs and requirements can change; verify implementation against the official docs at build time.
"""
