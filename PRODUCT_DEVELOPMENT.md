# Product Development Plan — ClipMarket

## 1. Product Overview

ClipMarket is a video review marketplace connecting consumers who create product review videos with brands that want to purchase licenses to use authentic user-generated content (UGC).

### Core Workflow

1. Consumer creates an account.
2. Consumer uploads a product review video.
3. Admin reviews and approves the video.
4. Approved video becomes available in the marketplace.
5. Brand creates an account and browses videos.
6. Brand purchases a video usage license.
7. Backend verifies payment.
8. Purchased video becomes available in the brand's library.

## 2. Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- TanStack Query
- Zustand
- React Hook Form
- Zod

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT
- bcrypt
- Zod

### External Services

- Cloudinary — Video storage
- Razorpay — Payment processing
- Vercel — Frontend deployment
- Render — Backend deployment
- MongoDB Atlas — Database hosting

---

# 3. Development Phases

## Phase 0 — Project Setup

**Goal:** Prepare the development environment and project structure.

### Tasks

- [ ] Create GitHub repository.
- [ ] Create frontend using Vite + React + TypeScript.
- [ ] Create backend using Node.js + Express + TypeScript.
- [ ] Configure Tailwind CSS.
- [ ] Configure shadcn/ui.
- [ ] Configure ESLint and Prettier.
- [ ] Configure environment variables.
- [ ] Configure MongoDB connection.
- [ ] Create backend health-check endpoint.
- [ ] Verify frontend and backend run locally.

### Deliverable

A working frontend and backend connected to MongoDB.

## Phase 1 — Database Design

**Goal:** Create the database models required by the MVP.

### Collections

- [ ] Users
- [ ] Brands
- [ ] VideoReviews
- [ ] Orders
- [ ] Payments
- [ ] Purchases
- [ ] WebhookEvents

### Tasks

- [ ] Create Mongoose schemas.
- [ ] Define relationships and references.
- [ ] Add required validation.
- [ ] Add unique indexes.
- [ ] Add timestamps.
- [ ] Define payment and video approval statuses.

### Deliverable

All database models are implemented and tested.

## Phase 2 — Authentication and Authorization

**Goal:** Implement secure registration, login, and role-based access.

### Tasks

- [ ] Create consumer registration.
- [ ] Create brand registration.
- [ ] Implement login.
- [ ] Hash passwords using bcrypt.
- [ ] Implement JWT authentication.
- [ ] Create authentication middleware.
- [ ] Create role-based authorization middleware.
- [ ] Implement logout.
- [ ] Implement current-user endpoint.
- [ ] Protect private routes.

### Roles

| Role     | Permissions                        |
| -------- | ---------------------------------- |
| Consumer | Upload and manage own videos       |
| Brand    | Browse and purchase video licenses |
| Admin    | Manage users and moderate videos   |

Admin accounts must be provisioned securely, not created through public registration.

### Deliverable

Working authentication and role-based access control.

## Phase 3 — Consumer Video Upload

**Goal:** Allow consumers to upload product review videos.

### Tasks

- [ ] Create consumer dashboard.
- [ ] Create video upload form.
- [ ] Add product name and category fields.
- [ ] Add video title and description.
- [ ] Add optional product rating.
- [ ] Integrate Cloudinary.
- [ ] Validate file type and file size.
- [ ] Upload video securely.
- [ ] Save video metadata in MongoDB.
- [ ] Set initial status to `PENDING`.
- [ ] Display uploaded videos and their statuses.

### Video Statuses

- `PENDING`
- `APPROVED`
- `REJECTED`

### Deliverable

Consumers can upload videos and track moderation status.

## Phase 4 — Admin Moderation

**Goal:** Allow administrators to review submitted videos.

### Tasks

- [ ] Create admin dashboard.
- [ ] Display pending videos.
- [ ] Implement video preview.
- [ ] Implement approve action.
- [ ] Implement reject action.
- [ ] Add rejection reason.
- [ ] Allow admin to set license price.
- [ ] Save reviewer and review timestamp.
- [ ] Prevent consumers from approving their own videos.

### Business Rules

- Only approved videos appear publicly.
- Rejected videos must not appear in the marketplace.
- Only authorized administrators can moderate videos.
- License price must be validated by the backend.

### Deliverable

A working video moderation system.

## Phase 5 — Public Video Marketplace

**Goal:** Allow brands to discover approved video reviews.

### Tasks

- [ ] Create marketplace landing page.
- [ ] Display approved video listings.
- [ ] Create video cards.
- [ ] Display product name and category.
- [ ] Display video preview or thumbnail.
- [ ] Display license price.
- [ ] Create video details page.
- [ ] Display license terms.
- [ ] Add basic category filtering.
- [ ] Add pagination.

### Business Rules

- Only approved listings are public.
- Pending and rejected listings must remain private.
- Public API responses must not expose private storage credentials or protected original video URLs.

### Deliverable

Brands can browse approved video reviews.

## Phase 6 — Brand Dashboard

**Goal:** Give brands a place to manage their activity.

### Tasks

- [ ] Create brand registration flow.
- [ ] Create brand profile.
- [ ] Create brand dashboard.
- [ ] Display purchased videos.
- [ ] Display purchase history.
- [ ] Display payment status.
- [ ] Display license information.

### Deliverable

Brands can manage their account and purchased licenses.

## Phase 7 — Razorpay Payment Integration

**Goal:** Allow brands to purchase video usage licenses.

### Tasks

- [ ] Create Razorpay account.
- [ ] Configure test API credentials.
- [ ] Create backend order endpoint.
- [ ] Fetch listing price from MongoDB.
- [ ] Create Razorpay order on the backend.
- [ ] Store local order information.
- [ ] Integrate Razorpay Checkout on frontend.
- [ ] Verify payment signature on backend.
- [ ] Configure Razorpay webhook.
- [ ] Verify webhook signature using the raw request body.
- [ ] Handle duplicate webhook events.
- [ ] Implement idempotent payment processing.
- [ ] Create purchase record after verified successful payment.
- [ ] Display payment success and failure states.

### Critical Payment Rules

- Never trust the frontend payment amount.
- Never grant access based only on the frontend success callback.
- Verify payment on the backend.
- Use integer paise for INR amounts.
- Do not create duplicate purchases for repeated webhook events.
- Never expose Razorpay secret keys in frontend code.

### Deliverable

A working end-to-end test payment and license purchase flow.

## Phase 8 — Purchased Video Library

**Goal:** Give brands secure access to videos they have purchased.

### Tasks

- [ ] Create purchased videos page.
- [ ] Fetch purchases for the authenticated brand.
- [ ] Verify purchase ownership on backend.
- [ ] Verify payment and license status.
- [ ] Generate short-lived signed Cloudinary URLs.
- [ ] Display purchased video.
- [ ] Display license terms and purchase details.
- [ ] Handle expired or invalid access.

### Business Rules

- Only the purchasing brand can access its library.
- A failed or pending payment must not grant access.
- Signed URLs must have a limited lifetime.
- Never expose unrestricted private media access.

### Deliverable

Brands can securely access purchased videos.

## Phase 9 — Frontend and Backend Integration

**Goal:** Connect all frontend screens to real backend APIs.

### Tasks

- [ ] Integrate authentication APIs.
- [ ] Integrate consumer upload APIs.
- [ ] Integrate admin moderation APIs.
- [ ] Integrate marketplace APIs.
- [ ] Integrate brand dashboard APIs.
- [ ] Integrate payment APIs.
- [ ] Integrate purchased library APIs.
- [ ] Add loading states.
- [ ] Add error states.
- [ ] Add empty states.
- [ ] Add success notifications.
- [ ] Verify protected routes.
- [ ] Verify refresh and session behavior.

### Deliverable

A fully integrated MVP without mocked business data or fake payment success.

## Phase 10 — Testing and Security

**Goal:** Verify that the product works correctly and protects user data.

### Backend Testing

- [ ] Test registration and login.
- [ ] Test role-based permissions.
- [ ] Test video upload validation.
- [ ] Test moderation permissions.
- [ ] Test marketplace filtering.
- [ ] Test payment signature verification.
- [ ] Test webhook signature verification.
- [ ] Test duplicate webhook handling.
- [ ] Test purchase ownership.
- [ ] Test signed video URL access.

### Frontend Testing

- [ ] Test registration and login forms.
- [ ] Test video upload flow.
- [ ] Test marketplace navigation.
- [ ] Test payment success and failure screens.
- [ ] Test dashboard behavior.
- [ ] Test responsive layouts.

### Security Checklist

- [ ] Validate all API inputs.
- [ ] Hash passwords.
- [ ] Protect private routes.
- [ ] Enforce authorization on the backend.
- [ ] Apply rate limiting to sensitive endpoints.
- [ ] Configure CORS.
- [ ] Protect secrets with environment variables.
- [ ] Validate Cloudinary uploads.
- [ ] Verify Razorpay signatures.
- [ ] Avoid logging sensitive information.

### Deliverable

A tested MVP ready for deployment.

## Phase 11 — Deployment

**Goal:** Deploy the application and verify the production environment.

### Frontend

- [ ] Deploy React application to Vercel.
- [ ] Configure production API URL.
- [ ] Configure frontend environment variables.
- [ ] Verify routing and page refresh behavior.

### Backend

- [ ] Deploy Express API to Render.
- [ ] Configure production environment variables.
- [ ] Connect MongoDB Atlas.
- [ ] Configure Cloudinary credentials.
- [ ] Configure Razorpay credentials.
- [ ] Configure production CORS.
- [ ] Configure Razorpay webhook URL.
- [ ] Verify health endpoint.

### Production Testing

- [ ] Register a consumer.
- [ ] Upload a video.
- [ ] Approve video using admin account.
- [ ] Register a brand.
- [ ] Browse approved videos.
- [ ] Complete a Razorpay test purchase.
- [ ] Verify purchase record.
- [ ] Access purchased video.
- [ ] Verify unauthorized users cannot access it.

### Deliverable

A deployed, end-to-end working MVP.

---

# 4. Final MVP Acceptance Criteria

The MVP is complete when all the following workflows work:

- [ ] Consumer can register and log in.
- [ ] Consumer can upload a product review video.
- [ ] Admin can approve or reject the video.
- [ ] Approved videos appear in the marketplace.
- [ ] Brand can register and log in.
- [ ] Brand can browse video listings.
- [ ] Brand can purchase a license using Razorpay.
- [ ] Backend verifies payment.
- [ ] Purchase is stored in MongoDB.
- [ ] Brand can access purchased videos.
- [ ] Unauthorized users cannot access protected videos.
- [ ] Application is deployed and usable.

# 5. Development Rules

1. Build one phase at a time.
2. Do not implement future features before the MVP works.
3. Never use mock data to claim a real feature is complete.
4. Keep controllers thin and business logic in services.
5. Validate inputs using Zod.
6. Keep authentication and authorization on the backend.
7. Write tests for critical business logic.
8. Do not expose private environment variables.
9. Verify payment server-side.
10. Commit working code after every completed phase.

# 6. Out of Scope for MVP

Do not build these features in the first version:

- AI video analysis.
- AI-powered recommendations.
- Consumer wallet and creator payouts.
- Subscription plans.
- Advanced analytics.
- Chat and messaging.
- Complex campaign management.
- DRM or guaranteed prevention of video downloads.
- Mobile applications.

These features can be considered after the core marketplace and payment workflow are working.

---

**Development principle:** First build a small product that completes one real transaction from video submission to paid license access. Improve and expand it only after that workflow works reliably.
