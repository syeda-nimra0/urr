# LearnHub LMS

A full-stack Learning Management System built with React, Express.js, Node.js, and MongoDB.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, Lucide    |
| Backend    | Node.js, Express.js, REST API           |
| Database   | MongoDB Atlas + Mongoose                |
| Auth       | JWT + Bcrypt                            |
| Uploads    | Cloudinary + Multer                     |
| Payments   | Stripe                                  |
| Deployment | Vercel (frontend) + Railway (backend)   |

---

## Project Structure

```
lms-app/
├── client/                   React frontend (Vite)
│   ├── src/
│   │   ├── api/              Axios instance
│   │   ├── components/       Reusable UI components
│   │   ├── context/          AuthContext (global auth state)
│   │   └── pages/            All route pages
│   ├── .env.example
│   └── package.json
│
└── server/                   Express backend
    ├── config/               DB + Cloudinary setup
    ├── controllers/          Business logic
    ├── middleware/            JWT auth + role guards
    ├── models/               Mongoose schemas
    ├── routes/               API route definitions
    ├── .env.example
    └── server.js
```

---

## Prerequisites

Install these before starting:

- Node.js v18 or higher — https://nodejs.org
- npm v9 or higher (comes with Node)
- Git — https://git-scm.com

---

## Step-by-Step Setup

### Step 1 — Clone the project

```bash
git clone <your-repo-url> lms-app
cd lms-app
```

Or if using the zip file:

```bash
unzip lms-app.zip
cd lms-app
```

---

### Step 2 — MongoDB Atlas Setup

1. Go to https://cloud.mongodb.com and create a free account
2. Click "Create a New Project" then "Build a Database"
3. Choose the FREE tier (M0 Sandbox)
4. Select a cloud provider and region close to you
5. Create a database user:
   - Username: your choice (e.g. `lmsadmin`)
   - Password: a strong password — save this
6. Under "Network Access", click "Add IP Address" → "Allow Access from Anywhere" (0.0.0.0/0)
7. Click "Connect" → "Connect your application"
8. Copy the connection string. It looks like:
   ```
   mongodb+srv://lmsadmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
9. Replace `<password>` with your actual password and add your DB name:
   ```
   mongodb+srv://lmsadmin:mypassword@cluster0.xxxxx.mongodb.net/lms?retryWrites=true&w=majority
   ```

---

### Step 3 — Cloudinary Setup

1. Go to https://cloudinary.com and sign up for a free account
2. From your Dashboard, copy:
   - Cloud Name
   - API Key
   - API Secret

---

### Step 4 — Stripe Setup

1. Go to https://stripe.com and create a free account
2. In the Stripe Dashboard, go to "Developers" → "API keys"
3. Copy:
   - Publishable key (starts with `pk_test_`)
   - Secret key (starts with `sk_test_`)
4. For webhooks (required for payment enrollment):
   - Go to "Developers" → "Webhooks" → "Add endpoint"
   - URL: `http://localhost:5000/api/payments/webhook` (local) or your deployed URL
   - Select event: `payment_intent.succeeded`
   - Copy the "Signing secret" (starts with `whsec_`)

---

### Step 5 — Backend Setup

```bash
cd server
```

Create your environment file:

```bash
cp .env.example .env
```

Open `server/.env` and fill in all values:

```env
PORT=5000
CLIENT_URL=http://localhost:5173

MONGO_URI=mongodb+srv://lmsadmin:yourpassword@cluster0.xxxxx.mongodb.net/lms?retryWrites=true&w=majority

JWT_SECRET=pick_any_long_random_string_minimum_32_characters
JWT_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_signing_secret
```

Install dependencies and start the server:

```bash
npm install
npm run dev
```

You should see:
```
Server running on port 5000
MongoDB connected: cluster0.xxxxx.mongodb.net
```

---

### Step 6 — Frontend Setup

Open a new terminal window:

```bash
cd client
```

Create your environment file:

```bash
cp .env.example .env
```

Open `client/.env` and fill in:

```env
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Open your browser at: http://localhost:5173

---

### Step 7 — Create Admin User

After registering a user normally, promote them to admin via MongoDB Atlas:

1. In MongoDB Atlas, click "Browse Collections"
2. Select your `lms` database → `users` collection
3. Find your user document
4. Click "Edit", change `"role": "student"` to `"role": "admin"`
5. Save

Or use MongoDB Compass (desktop app) to connect and edit directly.

---

## API Endpoints Reference

### Auth
```
POST   /api/auth/register          Register new user
POST   /api/auth/login             Login
GET    /api/auth/me                Get logged-in user (protected)
PUT    /api/auth/update-profile    Update name/bio (protected)
PUT    /api/auth/change-password   Change password (protected)
```

### Courses
```
GET    /api/courses                Get all published courses (public)
GET    /api/courses/:id            Get single course (public)
GET    /api/courses/admin/all      Get all courses including drafts (admin)
POST   /api/courses                Create course (admin)
PUT    /api/courses/:id            Update course (admin)
DELETE /api/courses/:id            Delete course (admin)
POST   /api/courses/:id/lessons    Add lesson to course (admin)
DELETE /api/courses/:id/lessons/:lessonId  Delete lesson (admin)
PUT    /api/courses/:id/publish    Toggle publish status (admin)
```

### Enrollments
```
POST   /api/enrollments            Enroll in free course (protected)
GET    /api/enrollments/mine       Get my enrollments (protected)
GET    /api/enrollments/check/:id  Check enrollment status (protected)
GET    /api/enrollments/all        Get all enrollments (admin)
```

### Assignments
```
POST   /api/assignments            Submit assignment with file (protected)
GET    /api/assignments/mine       Get my submissions (protected)
DELETE /api/assignments/:id        Delete own assignment (protected)
GET    /api/assignments/all        Get all assignments (admin)
GET    /api/assignments/course/:id Get submissions for a course (admin)
PUT    /api/assignments/:id/grade  Grade an assignment (admin)
```

### Progress
```
GET    /api/progress/:courseId              Get progress in a course (protected)
POST   /api/progress/:courseId/complete-lesson  Mark lesson complete (protected)
```

### Payments
```
POST   /api/payments/create-intent  Create Stripe PaymentIntent (protected)
POST   /api/payments/webhook        Stripe webhook handler (public, raw body)
GET    /api/payments/history        Get payment history (protected)
```

---

## Roles and Access

| Feature              | Student | Admin |
|----------------------|---------|-------|
| Browse courses       | Yes     | Yes   |
| Enroll (free)        | Yes     | No    |
| Pay for premium      | Yes     | No    |
| Track progress       | Yes     | No    |
| Submit assignments   | Yes     | No    |
| Create/edit courses  | No      | Yes   |
| Add lessons          | No      | Yes   |
| Publish courses      | No      | Yes   |
| Grade assignments    | No      | Yes   |
| View all students    | No      | Yes   |
| View all enrollments | No      | Yes   |

---

## Deployment Guide

### Deploy Backend to Railway

1. Push your project to GitHub
2. Go to https://railway.app and sign up
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repo, choose the `server/` directory
5. Railway auto-detects Node.js
6. Go to your service → "Variables" → add all your `.env` values
7. Your backend URL will be something like: `https://lms-server.up.railway.app`

### Deploy Frontend to Vercel

1. Go to https://vercel.com and sign up
2. Click "Add New Project" → import your GitHub repo
3. Set Root Directory to `client`
4. Add environment variables:
   - `VITE_API_URL` = `https://lms-server.up.railway.app/api`
   - `VITE_STRIPE_PUBLISHABLE_KEY` = `pk_test_...`
5. Deploy — Vercel gives you a URL like: `https://lms-app.vercel.app`

### Update CORS after deployment

In `server/.env` on Railway, update:

```env
CLIENT_URL=https://lms-app.vercel.app
```

### Update Stripe Webhook for production

In the Stripe Dashboard, update your webhook endpoint URL to:
```
https://lms-server.up.railway.app/api/payments/webhook
```

---

## Testing Stripe Payments (Test Mode)

Use these test card numbers in the checkout form:

| Card Number         | Result               |
|---------------------|----------------------|
| 4242 4242 4242 4242 | Payment succeeds     |
| 4000 0000 0000 0002 | Card declined        |
| 4000 0025 0000 3155 | Requires 3D Secure   |

Use any future expiry date, any 3-digit CVC, any ZIP code.

---

## Common Issues

**MongoDB connection fails**
- Check that your IP is whitelisted in Atlas Network Access
- Verify the connection string format including the database name

**JWT token errors**
- Make sure `JWT_SECRET` is the same in `.env` — never change it after users have logged in

**Cloudinary upload fails**
- Double-check all three Cloudinary values (cloud name, API key, API secret)
- Verify the file format is in the allowed list

**Stripe webhook not triggering enrollment**
- For local testing, install the Stripe CLI:
  ```bash
  stripe listen --forward-to localhost:5000/api/payments/webhook
  ```
- This gives you a live `STRIPE_WEBHOOK_SECRET` for local testing

**CORS errors in browser**
- Make sure `CLIENT_URL` in the server `.env` exactly matches your frontend URL (no trailing slash)
