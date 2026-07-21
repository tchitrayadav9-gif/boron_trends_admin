# Boron Trends Admin Management Platform

A complete, production-grade, separate Admin Management Platform for **Boron Trends Men's Wear**. This system operates as a secure, standalone portal connecting to the shared PostgreSQL database and backend APIs alongside the customer-facing shopping application.

---

## 🛠️ Technology Stack
* **Frontend:** React.js, Vite, Tailwind CSS v4, React Router DOM, Recharts, Lucide Icons, Axios, Context API
* **Backend:** Node.js, Express.js, Prisma ORM, JWT, bcryptjs, Helmet, CORS
* **Database:** PostgreSQL

---

## 📂 Directory Structure
```
boron_trends_admin/
├── package.json (Vite Frontend Config)
├── vite.config.js (Vite Config with Tailwind v4)
├── docker-compose.yml (PostgreSQL local service config)
├── src/ (Frontend Code)
│   ├── components/ (Sidebar, Header, AlertBanner, KPICard)
│   ├── context/ (AuthContext for session states)
│   ├── pages/ (Login, Dashboard, Orders, Products, Inventory, Analytics, Settings, Profile)
│   ├── utils/ (Axios Client api.js)
│   ├── App.jsx (Routes config)
│   └── main.jsx
│
└── backend/ (Express Backend Code)
    ├── package.json
    ├── app.js (Express Middlewares & routes attachment)
    ├── server.js (Main listener)
    ├── prisma/
    │   ├── schema.prisma (PostgreSQL Database Schema)
    │   └── seed.js (Admin seed script)
    ├── middleware/ (Authentication check)
    ├── routes/ (API endpoints mapping)
    └── controllers/ (Auth, Orders, Products, Inventory, Categories, Analytics, Settings)
```

---

## ⚙️ Initial Setup & Development Run

### 1. Database Initialization
Ensure you have a running PostgreSQL instance. If Docker is installed, you can spin up the pre-configured Postgres service in the root directory:
```bash
docker compose up -d
```
This spins up a database named `borontrends` accessible on port `5432` with username/password `postgres/postgres`.

### 2. Environment Configurations
Configure the database connection and environment variables:
* **Backend Setup:** Review `backend/.env` (created from `backend/.env.example`). Adjust the `DATABASE_URL` if not using the default Docker container setup:
  ```env
  DATABASE_URL="postgresql://postgres:postgres@localhost:5432/borontrends?schema=public"
  JWT_SECRET="super-secret-boron-trends-jwt-key-2026-change-me"
  PORT=5000
  ```
* **Frontend Setup (Optional):** Define variables in the root directory `.env` if custom endpoints are used:
  ```env
  VITE_API_BASE_URL=http://localhost:5000/api/admin
  VITE_ENABLE_ADMIN_PREFILL=true
  ```

### 3. Install Dependencies & Build Prisma Schema
From the root directory:
```bash
# Install frontend packages
npm install --legacy-peer-deps

# Install backend packages
cd backend
npm install
```

With the database online, generate the Prisma Client and run migrations:
```bash
# In the backend/ folder:
npx prisma migrate dev --name init
```

### 4. Seed the Database
Run the seed script to create the initial admin account and mock catalog data:
```bash
# In the backend/ folder:
npm run db:seed
```

#### Seeded Super Admin Credentials:
* **Email:** `sanjaypallapu921@gmail.com`
* **Development Password:** `sanjay@2006`
* **Mobile Number:** `+91 79891 63216`
* **Role:** `SUPER_ADMIN`

### 5. Running the Application
Open two separate terminal shells:
* **Run API Backend:**
  ```bash
  cd backend
  npm run start  # or npm run dev for nodemon hot reload
  ```
* **Run React Frontend:**
  ```bash
  # In root directory:
  npm run dev
  ```
The frontend portal will boot at `http://localhost:5173`. Navigate to `http://localhost:5173/admin/login` to authenticate.

---

## 📋 API Documentation

All protected routes require standard JWT tokens in secure HTTP-only cookies (`admin_token`) or Bearer headers.

### Authentication
* `POST /api/admin/auth/login` - Login, signs JWT cookie.
* `POST /api/admin/auth/logout` - Logout, clears cookie.
* `GET /api/admin/auth/me` - Fetch profile metadata.
* `PATCH /api/admin/auth/change-password` - Update admin password.

### Dashboard
* `GET /api/admin/dashboard/summary` - General order count card tallies.
* `GET /api/admin/dashboard/recent-orders` - Recent orders ticker list.
* `GET /api/admin/dashboard/low-stock` - Critical low-stock warning checklist.

### Orders Management
* `GET /api/admin/orders` - Advanced filterable orders list.
* `GET /api/admin/orders/:id` - Full order details with item list and timeline.
* `PATCH /api/admin/orders/:id/status` - General status progression.
* `POST /api/admin/orders/:id/accept` - Mark new order as `CONFIRMED`.
* `POST /api/admin/orders/:id/reject` - Reject order, state `REJECTED`, requires reason, restores variant stock.
* `POST /api/admin/orders/:id/cancel` - Cancel order, state `CANCELLED`, requires reason, restores variant stock.

### Catalog & Variant Editor
* `GET /api/admin/products` - Filterable products listing.
* `GET /api/admin/products/:id` - Single product specifications.
* `POST /api/admin/products` - Create new style, images, and variant codes.
* `PATCH /api/admin/products/:id` - Update description, variants, and image order.
* `DELETE /api/admin/products/:id` - Archiving action (soft deletes to status `INACTIVE`).

### Inventory Logs
* `GET /api/admin/inventory` - Current SKU variant stock counts.
* `PATCH /api/admin/inventory/:variantId` - Inline stock adjustments.
* `POST /api/admin/inventory/:variantId/adjust` - Relative stock update transactions.
* `GET /api/admin/inventory/logs` - Historical movements logger.

### Category Management
* `GET /api/admin/categories` - Fetch categories with child subcategories.
* `POST /api/admin/categories` - Create new category.
* `PATCH /api/admin/categories/:id` - Update category details.
* `DELETE /api/admin/categories/:id` - Remove category.

---

## 🚀 Deployment Instructions

### Express Backend Deployment
1. Set environment variables on your cloud provider (Heroku, Render, AWS, GCP, etc.):
   * `NODE_ENV=production`
   * `DATABASE_URL` (production connection string)
   * `JWT_SECRET` (strong secret phrase)
   * `ADMIN_CLIENT_URL` (production admin URL)
   * `CUSTOMER_CLIENT_URL` (production customer shop URL)
2. Run standard migrations before boot: `npx prisma migrate deploy`
3. Execute `npm start` to run the node listener.

### React Frontend Deployment
1. Set environment variables during build time:
   * `VITE_API_BASE_URL` (your production Express API URL)
   * `VITE_ENABLE_ADMIN_PREFILL=false` (highly recommended to disable for production)
2. Generate static bundles: `npm run build`
3. Deploy the resulting `/dist` folder to static web hostings (Vercel, Netlify, Cloudflare Pages, S3).
