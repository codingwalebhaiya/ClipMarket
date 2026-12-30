## database design for clipmarket

## 1. Database Goals

Use MongoDB Atlas with Mongoose for the MVP. Keep the data model small but enforce uniqueness, ownership, payment consistency, and license access.

Core entities:

- Users and brand profiles
- Video review listings
- Checkout orders
- Payment records
- Purchases/licenses
- Optional webhook event ledger

Use MongoDB as the source of truth for listing price, order state, payment state, and purchase entitlement.

## 2. Collections

### 2.1 `users`

```ts
type UserRole = "consumer" | "brand" | "admin";

interface User {
  _id: ObjectId;
  name: string;
  email: string; // normalized lowercase, unique
  passwordHash: string; // bcrypt hash only
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes:

- Unique `{ email: 1 }`
- Optional `{ role: 1, createdAt: -1 }`

Rules:

- Public signup allows only `consumer` or `brand`.
- Admin users are seeded/provisioned securely.
- Never return `passwordHash` from API.

### 2.2 `brands`

```ts
interface Brand {
  _id: ObjectId;
  userId: ObjectId; // ref users, unique
  brandName: string;
  slug: string; // unique
  website?: string;
  industry?: string;
  description?: string;
  logoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes:

- Unique `{ userId: 1 }`
- Unique `{ slug: 1 }`

A Brand Buyer is still a User with `role: "brand"`; brand details are stored separately.

### 2.3 `videoReviews`

```ts
type ReviewStatus = "pending" | "approved" | "rejected";

interface VideoReview {
  _id: ObjectId;
  consumerId: ObjectId; // ref users
  productName: string;
  category: string;
  title: string;
  description: string;
  rating?: number; // e.g. 1–5
  cloudinaryPublicId: string;
  secureUrl: string; // private/gated delivery strategy required
  thumbnailUrl: string;
  durationSeconds: number;
  status: ReviewStatus;
  pricePaise: number; // INR integer paise, not decimal rupees
  currency: "INR";
  license: {
    version: string;
    summary: string;
    permittedUse: string[];
    termMonths?: number;
  };
  rejectionReason?: string;
  reviewedBy?: ObjectId; // ref users/admin
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes:

- `{ status: 1, createdAt: -1 }`
- `{ category: 1, status: 1, createdAt: -1 }`
- `{ consumerId: 1, createdAt: -1 }`

Rules:

- Public marketplace query must always filter `status: "approved"`.
- Public response should omit `cloudinaryPublicId` and protected permanent asset URLs.
- Only owner may edit/delete their pending submission.
- Approval/rejection must be performed by admin and recorded.
- If approved content changes, it must return to pending review.

### 2.4 `orders`

```ts
type OrderStatus =
  | "created"
  | "payment_pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

interface Order {
  _id: ObjectId;
  buyerId: ObjectId; // ref users, role brand
  listingId: ObjectId; // ref videoReviews
  gateway: "razorpay";
  gatewayOrderId: string; // unique
  amountPaise: number;
  currency: "INR";
  status: OrderStatus;
  licenseSnapshot: {
    version: string;
    summary: string;
    permittedUse: string[];
    termMonths?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes:

- Unique `{ gatewayOrderId: 1 }`
- `{ buyerId: 1, createdAt: -1 }`
- `{ listingId: 1, status: 1 }`

Rules:

- Amount is calculated server-side from the listing.
- Listing price/license are copied to the order as a snapshot so later listing edits do not change a completed order.
- Never trust browser-provided amount, buyer ID, status, or license.
- An order must belong to the authenticated buyer.

### 2.5 `payments`

```ts
type PaymentStatus =
  | "created"
  | "authorized"
  | "captured"
  | "failed"
  | "refunded"
  | "unverified";

interface Payment {
  _id: ObjectId;
  orderId: ObjectId; // ref orders
  gateway: "razorpay";
  gatewayPaymentId?: string; // unique when present
  signatureVerified: boolean;
  amountPaise: number;
  currency: "INR";
  status: PaymentStatus;
  capturedAt?: Date;
  failureCode?: string;
  failureDescription?: string; // sanitized; no sensitive instrument data
  webhookEventId?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes:

- Unique sparse `{ gatewayPaymentId: 1 }`
- `{ orderId: 1, createdAt: -1 }`
- Optional unique sparse `{ webhookEventId: 1 }` if gateway event IDs are reliably unique

Rules:

- Never store card, bank, UPI PIN, or payment instrument details.
- Verify gateway signature before marking a browser-returned payment as verified.
- Reconcile status from signed gateway webhook or verified gateway API result.
- A payment must match order ID, amount, and currency.

### 2.6 `purchases`

```ts
interface Purchase {
  _id: ObjectId;
  buyerId: ObjectId; // ref users
  listingId: ObjectId; // ref videoReviews
  orderId: ObjectId; // ref orders, unique
  paymentId: ObjectId; // ref payments
  licenseSnapshot: {
    version: string;
    summary: string;
    permittedUse: string[];
    termMonths?: number;
  };
  licenseGrantedAt: Date;
  licenseExpiresAt?: Date;
  createdAt: Date;
}
```

Indexes:

- Unique `{ orderId: 1 }`
- Unique `{ buyerId: 1, listingId: 1 }` for one-time purchase policy
- `{ buyerId: 1, createdAt: -1 }`

Rules:

- Purchase is created only after verified/captured payment.
- Purchase creation is idempotent.
- Library access checks buyer ID, payment/order status, and license validity.
- If future renewal or multiple license tiers are added, revisit the unique buyer+listing constraint.

### 2.7 `webhookEvents` (recommended)

```ts
interface WebhookEvent {
  _id: ObjectId;
  gateway: "razorpay";
  gatewayEventId?: string;
  eventType: string;
  payloadHash: string; // avoid storing unnecessary raw personal data
  processingStatus: "received" | "processed" | "failed";
  receivedAt: Date;
  processedAt?: Date;
  errorCode?: string;
}
```

Indexes:

- Unique sparse `{ gatewayEventId: 1 }` if provider event ID is present
- `{ processingStatus: 1, receivedAt: 1 }`

Use this to deduplicate webhook processing and aid reconciliation. Do not log secrets or full payloads indiscriminately.

## 3. Relationship Overview

```text
User (consumer) 1 ─── N VideoReview
User (brand)    1 ─── 1 Brand
User (brand)    1 ─── N Order
VideoReview     1 ─── N Order (multiple buyers may license a listing)
Order           1 ─── N Payment attempts/events
Order           1 ─── 0..1 Purchase
User (brand)    1 ─── N Purchase
VideoReview     1 ─── N Purchase
```

## 4. Payment State Model

Suggested state flow:

```text
created → payment_pending → paid
                      ↘ failed
                      ↘ cancelled

paid → refunded (only after a verified refund operation)
```

Payment may separately move through:

```text
created → authorized → captured
   ↘ failed
   ↘ unverified (verification issue; reconcile)
captured → refunded
```

Rules:

- `paid` must represent verified/captured payment, not a frontend redirect.
- Do not allow arbitrary client status transitions.
- Late webhook must safely reconcile a previously pending order.
- Refund status must be updated from verified gateway response/event or trusted backend operation.

## 5. Data Integrity and Consistency

- Use unique indexes for email, gateway order ID, gateway payment ID, purchase order ID, and one-time buyer/listing purchase.
- Use idempotent service functions such as `confirmPaymentAndGrantPurchase`.
- Avoid creating purchase before payment confirmation.
- Where MongoDB deployment supports transactions, use a transaction for payment/order/purchase updates.
- If transactions are unavailable, make each write idempotent and reconcile partial completion safely.
- Ensure duplicate webhook or verify requests do not create duplicate records.
- Store dates as UTC.
- Store money in integer paise.
- Normalize emails before lookup/indexing.
- Use `.select("-passwordHash")` or DTO mapping for user responses.
- Validate ObjectId route params and return safe 404/400 errors.

## 6. API DTO / Response Safety

Do not return Mongoose documents directly. Map to safe DTOs.

### Public marketplace listing DTO

```ts
{
  (id,
    title,
    productName,
    category,
    description,
    rating,
    thumbnailUrl,
    creatorDisplayName,
    pricePaise,
    currency,
    licenseSummary);
}
```

Exclude:

- Consumer email/private profile
- Cloudinary private identifiers
- Protected permanent media URL
- Moderation notes/rejection reason
- Payment/order internals

### Buyer library DTO

Include:

- Purchase ID
- Listing metadata
- Purchase date
- License version/summary/expiry
- Whether access is currently available

Media access URL should be requested separately from a protected endpoint and should be short-lived.

## 7. Retention and Operational Notes

- Delete or clean orphan Cloudinary assets after failed submission creation where possible.
- Keep payment/order records for support and reconciliation; do not delete them casually.
- Provide a basic admin/manual reconciliation process for payment mismatches.
- Avoid storing full webhook bodies unless necessary; if stored, restrict access and retention.
- Add indexes based on real query patterns; avoid speculative index sprawl.
  """
