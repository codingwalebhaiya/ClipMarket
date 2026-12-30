## frontend design for clipmarket

## 1. Design Direction

Build a clean, trustworthy, modern B2B marketplace for authentic product-review videos. It should feel like a focused SaaS product: content-forward, clear pricing/license information, and an easy purchase flow.

### Visual principles
- Strong hierarchy; marketplace video thumbnails are the main visual focus.
- White or very light neutral backgrounds, dark readable text, one restrained brand accent.
- Consistent spacing, rounded cards, subtle borders, minimal shadows.
- Avoid excessive gradients, glassmorphism, animated backgrounds, and decorative UI.
- Clear status and payment feedback; no ambiguous “success” states.
- Responsive desktop-first layout that remains usable on mobile.

Use Tailwind and shadcn/ui. Prefer composing existing primitives over building bespoke components for every screen.

## 2. Design Tokens (suggested)

- Background: near-white / neutral 50
- Surface: white
- Text: slate 900
- Secondary text: slate 600
- Border: slate 200
- Primary: indigo/blue 600 (use consistently)
- Success: green 600
- Warning/pending: amber 600
- Error/rejected: red 600
- Radius: cards 12–16px; buttons/inputs 8–10px
- Content max width: approximately 1200px
- Form width: approximately 440–560px

Do not hardcode color values across components. Use CSS variables/theme tokens compatible with shadcn.

## 3. Navigation and App Shell

### Public navigation
- Product logo/name
- Browse Videos
- How It Works (short page/section)
- Sign In
- Join / Register

### Authenticated Consumer navigation
- Marketplace
- Submit a Video
- My Submissions
- Profile
- Sign Out

### Authenticated Brand navigation
- Marketplace
- My Library
- Orders
- Brand Profile
- Sign Out

### Admin navigation
- Moderation Queue
- Marketplace preview (optional)
- Sign Out

Use role-aware navigation after `/auth/me` resolves. Do not trust frontend role state as authorization; backend still checks every route.

## 4. Required Screens

### 4.1 Landing page
- Short headline explaining approved product videos and licensing.
- Primary CTA: Browse Videos.
- Secondary CTA: Join as Consumer / Join as Brand.
- Three-step “Submit → Approve → Purchase/License” explanation.
- Simple trust section: content permission, moderation, clear usage license.
- Footer links: Terms, Privacy, License, Contact/Takedown.

### 4.2 Register / Login
Register fields:
- Name
- Email
- Password
- Role: Consumer or Brand Buyer
- For Brand: brand name (can be collected in a short second step)
- Required terms/privacy acknowledgement

Login:
- Email
- Password
- Submit
- Forgot password can be omitted in MVP; clearly state support route if absent.

UX:
- Inline Zod validation.
- Password visibility toggle.
- Pending state on submit; prevent duplicate submissions.
- Safe server error text; no account enumeration where practical.
- Redirect by role only after `/auth/me` confirms session.

### 4.3 Marketplace
- Page title and short subtitle.
- Search input and category filter; keep filters minimal.
- Video cards in responsive grid.
- Card fields: thumbnail, title, product/category, rating if provided, creator display name, price, short license label.
- Do not autoplay video in the grid.
- Pagination or “Load more”; never load the entire catalog.
- Empty state: explain no matches and offer clear filters.
- Only approved listings are shown.

### 4.4 Video detail
- Main preview or poster.
- Review title, creator display name, product name/category, description, optional rating.
- Price shown prominently in INR.
- License summary: permitted placements, term, and restrictions.
- CTA: “Purchase license”.
- Secondary text: “After verified payment, this video appears in your library.”
- Public API must not reveal private Cloudinary IDs or gated permanent media URLs.
- If already purchased by current brand, show “View in Library” instead of Buy.

### 4.5 Consumer dashboard
Tabs or sections:
- Submit a Video
- My Submissions

Upload form fields:
- Product name
- Category
- Review title
- Short description
- Optional rating
- Video file
- Rights/permission confirmation checkbox

Show upload progress and validation:
- Supported file types
- Max file size and duration
- Upload failure/retry
- Submission status: Pending, Approved, Rejected
- Rejection reason when available

Consumer can edit/delete own pending submissions only. Approved video edits should require re-moderation.

### 4.6 Admin moderation
- Pending queue table/list with thumbnail, title, consumer, category, submitted date.
- Preview video and metadata.
- Approve button.
- Reject button opens dialog requiring reason.
- Confirmation and loading state.
- Show reviewed status and moderator/time.
- Avoid bulk moderation in MVP.

### 4.7 Brand library
- Purchased videos only.
- Card fields: thumbnail, title, product/category, purchase date, license expiration if applicable.
- “Watch” / “Access Video” CTA.
- License terms and order reference available from detail.
- Access URL obtained from backend after purchase check; never store a long-lived signed URL in Zustand or localStorage.

### 4.8 Orders and checkout
Checkout:
- Listing and license summary
- Amount/currency
- Razorpay Checkout launch
- Prevent duplicate clicks
- Clear payment pending / failed / cancelled states

Result screen:
- Do not show final success until API reports verified paid state.
- Display order reference.
- Link to My Library.
- On delayed webhook, show “Payment confirmation pending” and poll/refetch order status.
- On failure, offer retry without creating duplicate purchase.

## 5. Component Inventory

Suggested reusable components:
- `AppShell`, `PublicNavbar`, `RoleNavbar`, `Footer`
- `PageHeader`, `Container`, `Section`
- `VideoCard`, `VideoGrid`, `VideoPlayer/Preview`
- `PriceLabel`, `LicenseSummary`
- `StatusBadge`, `EmptyState`, `ErrorState`, `LoadingSkeleton`
- `ConfirmDialog`, `RejectVideoDialog`
- `UploadDropzone`, `UploadProgress`
- `CheckoutButton`, `PaymentStatusPanel`
- `OrderCard`, `LibraryVideoCard`
- shadcn primitives: Button, Card, Dialog, DropdownMenu, Form, Input, Label, Select, Skeleton, Table, Tabs, Toast/Sonner, Badge

## 6. Frontend State and Data Rules

- TanStack Query owns API/server state: current user, listings, submissions, orders, library, moderation queue.
- Zustand only for small client/UI state such as modal state or non-persisted filters if needed.
- Do not persist purchase entitlement, role authorization, payment status, or signed media URLs in local storage.
- Use React Hook Form + Zod for form state and validation.
- Centralize API client, credentials/cookie behavior, error parsing, and base URL.
- Use query invalidation after mutations: submission, moderation, payment verification, profile changes.
- Use route guards for UX only; backend authorization remains mandatory.

## 7. Routes (suggested)

```text
/
 /login
 /register
 /marketplace
 /marketplace/:videoId
 /consumer/dashboard
 /consumer/submit
 /consumer/submissions
 /brand/dashboard
 /brand/library
 /brand/orders
 /brand/profile
 /admin/moderation
 /checkout/:listingId
 /payment/result
 /terms
 /privacy
 /license
 /contact
```

Route access:
- Public: landing, marketplace, listing detail, login/register, legal pages.
- Consumer: consumer dashboard/submit/submissions.
- Brand: brand dashboard/library/orders/profile/checkout.
- Admin: moderation.
- A logged-in user with the wrong role should receive a friendly access-denied page and safe redirect.

## 8. UX Acceptance Criteria

- Every page works at mobile, tablet, and desktop breakpoints.
- Buttons and inputs have focus-visible states and keyboard access.
- Form errors are shown beside relevant fields.
- Upload and payment operations show progress and prevent accidental duplicate actions.
- Marketplace never displays pending/rejected listings.
- Checkout clearly shows amount and license before user pays.
- Payment status is persisted and can be recovered after refresh.
- Library access requires backend confirmation.
- No fake payment success, hardcoded entitlement, or frontend-only security logic.
"""