# ClipMarket

A video review marketplace that connects brands with authentic product video reviews created by consumers.

Brands can discover video reviews, purchase usage licenses, and access their purchased content.

## Features

- User registration and login
- Consumer video uploads
- Admin video approval and rejection
- Public video marketplace
- Brand dashboard
- Video license purchases
- Razorpay payment integration
- Secure access to purchased videos

## Tech Stack

**Frontend**

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui

**Backend**

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose

**Other Tools**

- JWT Authentication
- Cloudinary
- Razorpay
- TanStack Query
- Zustand
- Zod

## User Roles

- **Consumer:** Upload and manage video reviews.
- **Brand:** Browse videos and purchase usage licenses.
- **Admin:** Review and approve uploaded videos.

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd clipmarket
```

### 2. Install dependencies

Install frontend and backend dependencies:

```bash
cd frontend
npm install

cd ../backend
npm install
```

### 3. Configure environment variables

Create `.env` files for the frontend and backend.

Add the required environment variables for MongoDB, JWT, Cloudinary, and Razorpay.

### 4. Run the application

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

## Project Structure

```text
clipmarket/
├── frontend/
├── backend/
├── AGENTS.md
├── frontend_design.md
├── database_design.md
├── secure_payment.md
└── README.md
```

## Payment Integration

ClipMarket uses Razorpay for secure payments.

Payment verification and purchase access are handled by the backend. A video license is granted only after successful payment verification.

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas
- Video Storage: Cloudinary

## Project Status

Currently under development.

## License

This project is developed for learning, demonstration, and product prototyping purposes.
