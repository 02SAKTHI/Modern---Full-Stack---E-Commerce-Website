# VELORA — Modern Full-Stack E-Commerce Platform

A production-ready, full-stack e-commerce web application built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **REST APIs**.

## Architecture & Tech Stack

- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS (Light & Dark themes)
- **Backend:** Next.js REST API Route Handlers (`/api/*`), Zod input validation
- **Database:** Prisma ORM (configured for zero-setup SQLite in dev; switch `provider = "postgresql"` in `prisma/schema.prisma` for production Postgres)
- **Authentication & RBAC:** HTTP-only signed JWT sessions (`jose`), `bcryptjs` password hashing, email verification, forgot/reset password, and `CUSTOMER` / `ADMIN` role enforcement
- **Payments:** Stripe PaymentIntents (`STRIPE_SECRET_KEY` or built-in interactive sandbox), Razorpay (UPI/Card), and Cash on Delivery (COD)
- **Media:** Multi-image product galleries with zoom & lightbox; Cloudinary signed upload API (`/api/admin/upload`)

## Project Structure

```
velora-commerce/
├── prisma/
│   ├── schema.prisma         # Relational schema (Users, Addresses, Categories, Products, Cart, Wishlist, Coupons, Orders, Reviews, Newsletter)
│   └── seed.ts               # Sample catalog, categories, coupons, reviews, users, and historical orders
├── src/
│   ├── app/
│   │   ├── api/              # REST API routes (auth, account, products, cart, wishlist, coupons, checkout, orders, admin/*)
│   │   ├── account/          # User profile, saved addresses, order history
│   │   ├── admin/            # Secure Admin Dashboard (Analytics, Products, Categories, Orders, Customers, Coupons, Reviews)
│   │   ├── auth/             # Login, Register, Forgot Password, Reset Password, Email Verification
│   │   ├── cart/             # Full shopping bag with coupon redemption & tax/shipping summary
│   │   ├── checkout/         # Multi-step checkout (Shipping, Billing, Stripe/Razorpay/COD)
│   │   ├── orders/           # Order Confirmation, Printable Tax Invoice, Live Order Tracking
│   │   ├── products/[slug]/  # Product details with image zoom, variants, reviews, related items
│   │   ├── shop/             # Searchable, filterable, sortable product catalog
│   │   └── wishlist/         # Saved wishlist
│   ├── components/           # Navbar, CartDrawer, ProductCard, ProductDetailClient, Footer, AdminProductModal
│   ├── context/              # Global StoreContext (Auth, Cart sync, Wishlist, Coupons, Theme, Toasts)
│   └── lib/                  # Prisma singleton, JWT/password auth, pricing calculator, Cloudinary helper, DTOs
└── .env.example
```

## Setup & Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and adjust secrets as needed (`.env` is preconfigured for instant local development):
   ```bash
   cp .env.example .env
   ```

3. **Initialize & seed the database:**
   ```bash
   npx prisma db push
   npm run db:seed
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Production build:**
   ```bash
   npm run build
   npm start
   ```

## Demo Credentials & Promo Codes

- **Admin Account:** `admin@velora.shop` / `Admin@123` (access `/admin`)
- **Customer Account:** `alex@velora.shop` / `Customer@123`
- **Sample Promo Codes:**
  - `WELCOME15` — 15% off orders $50+ (up to $100)
  - `VELORA25` — $25 off orders $150+
  - `VIP30` — 30% off orders $250+ (up to $150)
- **Sample Order Tracking Numbers:** `VLR-2026-1001`, `VLR-2026-1002`, `VLR-2026-1003`
