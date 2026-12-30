# ClipMarket — Video UGC Marketplace

A two-sided marketplace where consumers submit authentic product-review videos and brands discover, purchase, and access licensed user-generated content (UGC).

**Discover authentic product videos. Purchase usage rights. Access licensed content.**

---

## Overview

ClipMarket connects consumers who create product-review videos with brands looking for authentic marketing content.

Consumers can submit product videos for moderation. Once approved by an administrator, videos become available in the public marketplace. Brand buyers can discover relevant content, purchase usage licenses through Razorpay, and access their purchased videos through a protected library.

The project is being developed as a functional 0-to-1 MVP, with a focus on real backend workflows, authentication, payment verification, data integrity, and access control.

## Core Features

### Consumer

- Register and log in as a consumer.
- Submit product-review videos.
- Upload video content to Cloudinary.
- View submitted videos and moderation status.
- Edit eligible pending submissions.
- Receive rejection feedback from administrators.

### Brand Buyer

- Register and create a brand profile.
- Browse approved product-review videos.
- Search and filter marketplace listings.
- View product information, pricing, and license terms.
- Purchase video usage licenses through Razorpay.
- View purchase history and orders.
- Access purchased content through a protected library.

### Administrator

- Secure administrator account provisioning.
- Access pending video submissions.
- Review submitted videos.
- Approve or reject submissions.
- Provide rejection reasons.
- Track moderation decisions.

### Payment and Licensing

- Server-side Razorpay order creation.
- Payment signature verification.
- Webhook signature verification.
- Idempotent payment processing.
- Purchase and license creation after verified payment.
- Protected access to purchased video content.
- License duration and usage terms stored with purchases.

---

## Product Workflow

```text
Consumer Registration
        |
        v
Submit Product Review Video
        |
        v
Upload Video to Cloudinary
        |
        v
Save Submission in MongoDB
        |
        v
   Pending Review
        |
        v
Administrator Moderation
        |
        +----------------------+
        |                      |
      Reject                 Approve
        |                      |
        v                      v
  Rejection Feedback     Public Marketplace
                               |
                               v
                         Brand Discovery
                               |
                               v
                         Select Video
                               |
                               v
                       Create Razorpay Order
                               |
                               v
                         Razorpay Checkout
                               |
                               v
                     Server-Side Verification
                               |
                               v
                      Confirmed Payment
                               |
                               v
                       Create Purchase
                               |
                               v
                       Brand's Library
                               |
                               v
                     Protected Video Access
```

---

## Technology Stack

### Frontend

| Technology      | Purpose                       |
| --------------- | ----------------------------- |
| React           | UI development                |
| TypeScript      | Type safety                   |
| Vite            | Development and build tooling |
| Tailwind CSS    | Styling                       |
| shadcn/ui       | UI components                 |
| React Router    | Client-side routing           |
| TanStack Query  | Server state management       |
| Zustand         | Lightweight client state      |
| React Hook Form | Form management               |
| Zod             | Client-side validation        |

### Backend

| Technology       | Purpose                   |
| ---------------- | ------------------------- |
| Node.js          | JavaScript runtime        |
| Express.js       | REST API                  |
| TypeScript       | Type safety               |
| MongoDB Atlas    | Database                  |
| Mongoose         | ODM and schema management |
| bcrypt           | Password hashing          |
| JSON Web Token   | Authentication            |
| HttpOnly Cookies | Secure token transport    |
| Zod              | Request validation        |

### External Services

| Service       | Purpose                    |
| ------------- | -------------------------- |
| Cloudinary    | Video storage and delivery |
| Razorpay      | Payment processing         |
| MongoDB Atlas | Managed database           |
| Vercel        | Frontend hosting           |
| Render        | Backend hosting            |

---

## System Architecture

```text
                 React + TypeScript
                         |
                         |
                    REST API
                         |
                         v
                 Express + Node.js
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
     Auth Module    Marketplace      Payment Module
          |              |              |
          v              v              v
       JWT/Cookie    Video Services   Razorpay
          |              |              |
          +--------------+--------------+
                         |
                         v
                    Mongoose
                         |
                         v
                   MongoDB Atlas
                         |
             +-----------+-----------+
             |                       |
             v                       v
         User Data              Marketplace Data
                                     |
                                     v
                                  Cloudinary
```

---

## Project Structure

The repository is organized into separate frontend and backend applications.

```text
clipmarket/
│
├── client/
│   ├── public/
│   └── src/
│       ├── app/
│       ├── routes/
│       ├── components/
│       │   └── ui/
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
│
├── server/
│   └── src/
│       ├── config/
│       │   └── database.ts
│       ├── models/
│       │   ├── user.model.ts
│       │   ├── brand.model.ts
│       │   ├── video-review.model.ts
│       │   ├── order.model.ts
│       │   ├── payment.model.ts
│       │   ├── purchase.model.ts
│       │   └── webhook-event.model.ts
│       ├── routes/
│       │   └── auth.routes.ts
│       ├── controllers/
│       │   └── auth.controller.ts
│       ├── services/
│       ├── middleware/
│       │   ├── auth.middleware.ts
│       │   ├── role.middleware.ts
│       │   ├── validate.middleware.ts
│       │   └── error.middleware.ts
│       ├── validators/
│       ├── utils/
│       ├── scripts/
│       │   ├── seed-admin.ts
│       │   └── verify-models.ts
│       ├── types/
│       ├── app.ts
│       └── server.ts
│
├── .gitignore
└── README.md
```

_The structure may expand as marketplace, upload, moderation, and payment modules are implemented._

---

## Database Design

ClipMarket uses MongoDB with Mongoose.

The MVP uses seven primary collections.

| Collection      | Responsibility                               |
| --------------- | -------------------------------------------- |
| `users`         | Consumer, brand, and administrator accounts  |
| `brands`        | Brand profile information                    |
| `videoReviews`  | Product-review video metadata and moderation |
| `orders`        | Checkout order records                       |
| `payments`      | Payment attempts and gateway references      |
| `purchases`     | Confirmed purchases and license entitlements |
| `webhookEvents` | Webhook deduplication and processing records |

### Main Relationships

```text
User
 ├── Consumer
 │     └── Many Video Reviews
 │
 ├── Brand
 │     └── One Brand Profile
 │
 └── Admin
       └── Moderates Video Reviews

Brand User
 ├── Many Orders
 └── Many Purchases

Video Review
 └── Many Purchases

Order
 └── Payment Attempts

Verified Payment
 └── Purchase / License
```

### Important Data Rules

- Email addresses are normalized and unique.
- Passwords are stored as bcrypt hashes.
- Roles are restricted to `consumer`, `brand`, and `admin`.
- Public registration cannot create administrator accounts.
- Money is stored as integer paise, not floating-point values.
- Video listings have `pending`, `approved`, and `rejected` moderation states.
- Purchase records preserve license terms.
- Unique indexes help prevent duplicate payments and purchases.
- Sensitive video storage fields are excluded from public listing responses.

---

## Authentication and Authorization

ClipMarket uses JWT authentication with HttpOnly cookies.

### Authentication Features

- Consumer registration.
- Brand registration.
- Login and logout.
- Password hashing with bcrypt.
- JWT token generation and verification.
- HttpOnly cookie-based token transport.
- Current-user endpoint.
- Account active-status verification.

### Authorization

| Role     | Permissions                                                    |
| -------- | -------------------------------------------------------------- |
| Consumer | Submit and manage eligible personal video reviews              |
| Brand    | Browse marketplace, purchase licenses, access own library      |
| Admin    | Moderate video submissions and manage administrative workflows |

Authorization is enforced on the backend rather than relying on frontend route protection.

### Authentication API

| Method | Endpoint                | Description                 |
| ------ | ----------------------- | --------------------------- |
| POST   | `/api/v1/auth/register` | Register consumer or brand  |
| POST   | `/api/v1/auth/login`    | Authenticate user           |
| POST   | `/api/v1/auth/logout`   | Clear authentication cookie |
| GET    | `/api/v1/auth/me`       | Get authenticated user      |

---

## Payment Architecture

Razorpay is the selected payment gateway for the India-first MVP.

### Payment Flow

1. Brand selects an approved video.
2. Frontend requests checkout from the backend.
3. Backend fetches the listing and price from MongoDB.
4. Backend creates a Razorpay order.
5. Frontend opens Razorpay Checkout.
6. Backend verifies the checkout payment signature.
7. Razorpay webhook signature is independently verified.
8. Backend reconciles the payment and order state.
9. A confirmed payment creates a purchase record.
10. The buyer receives access through their library.

### Payment Security Rules

- Never trust prices supplied by the frontend.
- Never expose Razorpay secret keys to the client.
- Never grant access based only on frontend checkout success.
- Verify payment signatures on the backend.
- Verify webhook signatures using the exact raw request body.
- Handle duplicate webhook deliveries idempotently.
- Use unique gateway payment IDs and purchase constraints.
- Do not store card, UPI, or bank instrument details.
- Do not grant licenses for failed, cancelled, or unverified payments.

### License Model

The MVP supports a basic non-exclusive license.

License information is saved with the purchase so that future changes to a listing do not silently change an existing buyer's purchased terms.

---

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js (LTS recommended)
- npm
- Git
- MongoDB Atlas account
- Cloudinary account
- Razorpay account for payment testing

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/clipmarket.git

cd clipmarket
```

Replace `YOUR_USERNAME` with the actual repository owner.

### 2. Install Dependencies

Backend:

```bash
cd server
npm install
```

Frontend:

```bash
cd ../client
npm install
```

### 3. Configure Backend Environment

Create `server/.env`:

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/clipmarket?retryWrites=true&w=majority

JWT_SECRET=replace_with_a_secure_random_secret
JWT_EXPIRES_IN=7d

CLIENT_ORIGIN=http://localhost:5173

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

### 4. Configure Frontend Environment

Create `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_RAZORPAY_KEY_ID=
```

Only public configuration belongs in Vite environment variables.

Never put database credentials, JWT secrets, Cloudinary API secrets, or Razorpay secret keys in frontend environment variables.

### 5. Start the Backend

From `server/`:

```bash
npm run dev
```

Expected development URL:

```text
http://localhost:5000
```

Health check:

```text
GET http://localhost:5000/health
```

### 6. Start the Frontend

From `client/`:

```bash
npm run dev
```

Expected development URL:

```text
http://localhost:5173
```

---

## Backend Scripts

The backend includes the following development scripts:

| Command                 | Purpose                           |
| ----------------------- | --------------------------------- |
| `npm run dev`           | Start backend in development mode |
| `npm run verify:models` | Verify model indexes              |
| `npm run seed:admin`    | Create an administrator account   |

Run the scripts from the `server/` directory.

---

## API Reference

All API endpoints use the following base path:

```text
/api/v1
```

### Authentication

| Method | Endpoint         | Access        |
| ------ | ---------------- | ------------- |
| POST   | `/auth/register` | Public        |
| POST   | `/auth/login`    | Public        |
| POST   | `/auth/logout`   | Authenticated |
| GET    | `/auth/me`       | Authenticated |

### Marketplace

| Method | Endpoint                  | Access |
| ------ | ------------------------- | ------ |
| GET    | `/marketplace/videos`     | Public |
| GET    | `/marketplace/videos/:id` | Public |

### Consumer

| Method | Endpoint                            | Access   |
| ------ | ----------------------------------- | -------- |
| POST   | `/consumer/videos/upload-signature` | Consumer |
| POST   | `/consumer/videos`                  | Consumer |
| GET    | `/consumer/videos/mine`             | Consumer |
| PATCH  | `/consumer/videos/:id`              | Consumer |

### Admin

| Method | Endpoint                   | Access |
| ------ | -------------------------- | ------ |
| GET    | `/admin/videos/pending`    | Admin  |
| PATCH  | `/admin/videos/:id/review` | Admin  |

### Payments

| Method | Endpoint                        | Access           |
| ------ | ------------------------------- | ---------------- |
| POST   | `/payments/checkout/:listingId` | Brand            |
| POST   | `/payments/verify`              | Brand            |
| POST   | `/payments/webhook/razorpay`    | Razorpay webhook |

### Brand Library

| Method | Endpoint                            | Access |
| ------ | ----------------------------------- | ------ |
| GET    | `/brand/library`                    | Brand  |
| GET    | `/brand/orders`                     | Brand  |
| GET    | `/brand/library/:purchaseId/access` | Brand  |

_The endpoint list describes the planned MVP API surface. An endpoint should be considered available only after its implementation and testing._

---

## Security Considerations

Security is a core requirement of the project.

The implementation is designed around the following principles:

1. **Password security:** bcrypt password hashing.
2. **Authentication:** JWT transported through HttpOnly cookies.
3. **Authorization:** Backend role-based middleware.
4. **Ownership:** Users can access only resources they are authorized to access.
5. **Validation:** Zod validation for API input.
6. **Payment integrity:** Server-side payment verification and webhook reconciliation.
7. **Data protection:** Safe response DTOs and restricted private fields.
8. **Media access:** Short-lived protected media URLs for purchased content.
9. **Environment security:** Secrets stored outside source control.
10. **Database integrity:** Unique indexes and idempotent payment processing.

### Known MVP Limitations

- Signed media URLs can be shared while valid; the MVP does not provide DRM.
- Automated creator payouts are not included.
- Advanced fraud detection is not included.
- The MVP uses a basic non-exclusive licensing model.
- Production readiness requires security testing, operational monitoring, and legal review.

---

## Development Roadmap

The project is being developed in incremental milestones.

| Phase | Milestone                              | Status      |
| ----- | -------------------------------------- | ----------- |
| M0    | Project setup and database connection  | Foundation  |
| M1    | Authentication and authorization       | In progress |
| M2    | Video submission and Cloudinary upload | Planned     |
| M3    | Admin moderation                       | Planned     |
| M4    | Brand marketplace                      | Planned     |
| M5    | Razorpay test-mode integration         | Planned     |
| M6    | Brand library and protected media      | Planned     |
| M7    | Deployment and production hardening    | Planned     |
| M8    | Live payment readiness                 | Planned     |

A milestone is complete only after its core functionality has been implemented and tested.

---

## Testing Strategy

The MVP should be verified through real API and end-to-end workflows.

Important scenarios include:

- Consumer and brand registration.
- Duplicate email rejection.
- Invalid login rejection.
- Admin registration prevention.
- Role-based route protection.
- Resource ownership enforcement.
- Video moderation behavior.
- Marketplace visibility restrictions.
- Successful and failed test payments.
- Invalid payment signature rejection.
- Duplicate webhook handling.
- Duplicate purchase prevention.
- Buyer library authorization.
- Protected media access.

---

## Deployment

Planned deployment architecture:

| Component     | Platform      |
| ------------- | ------------- |
| Frontend      | Vercel        |
| Backend       | Render        |
| Database      | MongoDB Atlas |
| Video storage | Cloudinary    |
| Payments      | Razorpay      |

Before production deployment:

- Configure production environment variables.
- Configure frontend/backend CORS correctly.
- Enable HTTPS.
- Configure Razorpay webhooks.
- Verify database indexes.
- Test payment reconciliation.
- Verify protected media access.
- Add privacy policy, terms, license terms, and support information.

---

## Contributing

This is an independent product development project.

For contributions:

1. Fork the repository.
2. Create a feature branch.
3. Implement the change.
4. Test the affected functionality.
5. Open a pull request with a clear description.

---

## License

Choose and add an appropriate open-source license before publishing this repository.

If the project includes third-party video assets, ensure you have permission to distribute them.

---

## Project Goal

ClipMarket is being built to demonstrate how a real two-sided marketplace works beyond a basic CRUD application.

The focus is on:

- Authentication and role-based authorization.
- MongoDB data modeling and integrity.
- Secure media uploads.
- Moderation workflows.
- Payment gateway integration.
- Webhook reliability and idempotency.
- License-based access control.
- Full-stack product development and deployment.

**The goal is a working marketplace where a consumer can submit a video, an administrator can approve it, a brand can purchase its usage rights, and verified payment unlocks the purchased content.**
