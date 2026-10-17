# Varina Luxury Furniture — Enterprise E-Commerce Platform & Mobile Application

A complete, production-ready, omnichannel luxury furniture e-commerce ecosystem crafted for **Varina Furniture** (specializing in solid Saagwood, aged Teak, handcrafted swings/jhullas, dining suites, and architectural bespoke commissions).

Powered by a **centralized REST API and normalized relational database**, this platform drives:
1. **Customer Web Storefront** (`apps/storefront`) — High-end editorial e-commerce with rich wood aesthetics, catalog filtering, cart, checkout, bespoke commissions, and order tracking.
2. **Executive Web Admin Dashboard** (`apps/admin`) — Comprehensive back-office suite with live revenue metrics, strict role-based access control (RBAC), catalog management, inventory ledger, order fulfillment, bespoke quotation pipeline, and white-glove logistics.
3. **Expo / React Native Mobile Application** (`apps/mobile`) — Cross-platform iOS & Android mobile shopping experience with native navigation, live API sync, cart, checkout, bespoke commissions, and consignment tracking.
4. **Central Backend REST API** (`apps/backend`) — Node.js & TypeScript service with Prisma ORM, JWT authentication, granular permission guards, and business logic.

---

## 1. Architecture Overview

```
                                      ┌────────────────────────────────────────┐
                                      │   PostgreSQL / SQLite Database          │
                                      │   (21 Relational Models via Prisma ORM)│
                                      └───────────────────▲────────────────────┘
                                                          │
                                      ┌───────────────────┴────────────────────┐
                                      │       Central Backend REST API         │
                                      │        Node.js / Express / TS          │
                                      │        http://localhost:5000           │
                                      └───────▲───────────▲────────────▲───────┘
                                              │           │            │
                    ┌─────────────────────────┴─┐         │            └─────────────────────────┐
                    │                           │         │                                      │
   ┌────────────────┴──────────────────┐        │  ┌──────┴───────────────────────────┐          │  ┌───────────────────────────────────┐
   │    Customer Web Storefront        │        │  │   Executive Admin Dashboard      │          │  │    Expo React Native Mobile App   │
   │    Next.js 15 / React 19 / TS     │        │  │   Next.js 15 / React 19 / TS     │          │  │    Expo SDK 57 / React Native     │
   │    http://localhost:3000          │        │  │   http://localhost:3001          │          │  │    iOS / Android / Expo Go        │
   └───────────────────────────────────┘        │  └──────────────────────────────────┘          │  └───────────────────────────────────┘
```

---

## 2. Project Structure

```text
b2b-ecommerce-platform/
├── apps/
│   ├── backend/                     # Central REST API Service
│   │   ├── prisma/
│   │   │   ├── schema.prisma        # 21 Normalized Relational Models
│   │   │   ├── seed.ts              # Idempotent DB Seeder (Staff, Roles, Products, Warehouses)
│   │   │   └── dev.db               # Local SQLite Database (PostgreSQL compatible)
│   │   ├── src/
│   │   │   ├── config/              # Environment & App Configuration
│   │   │   ├── controllers/         # 17 Feature Controllers (Auth, Orders, Inventory, etc.)
│   │   │   ├── middleware/          # JWT Auth, Role & Granular Permission Guards
│   │   │   ├── routes/api.router.ts # Versioned REST Endpoints (/api/v1/*)
│   │   │   └── server.ts            # Express Server Entrypoint
│   │   ├── test/
│   │   │   └── api.test.ts          # Automated End-to-End Integration Test Suite (10/10 PASS)
│   │   └── package.json
│   ├── storefront/                  # Customer-Facing Web Experience
│   │   ├── app/
│   │   │   ├── components/          # Navbar, Footer, ProductCard, Announcement
│   │   │   ├── products/            # Catalog Grid & Product Details with Variants
│   │   │   ├── cart/                # Dynamic Cart with Voucher Discounts
│   │   │   ├── checkout/            # Multi-Step Address, Delivery, & Payment Flow
│   │   │   ├── order-success/       # Real-time Order Receipt & Milestone Tracker
│   │   │   ├── custom-quote/        # Bespoke Commission Atelier Request Form
│   │   │   ├── account/             # Customer Portal (Orders, Quotations, Addresses)
│   │   │   └── auth/                # Login & Registration
│   │   └── package.json
│   ├── admin/                       # Executive Management Dashboard
│   │   ├── app/
│   │   │   ├── login/               # Protected Staff Gateway (Customer Access Denied)
│   │   │   └── page.tsx             # Master Dashboard (Metrics, RBAC, Products, Orders, Quotes)
│   │   └── package.json
│   └── mobile/                      # Expo Cross-Platform Mobile Application
│       ├── src/
│       │   ├── app/
│       │   │   ├── _layout.tsx      # Stack Navigation Router
│       │   │   ├── home.tsx         # Mobile Feed, Category Carousel, & Bespoke Spotlight
│       │   │   ├── cart.tsx         # Mobile Shopping Cart & Coupon Calculations
│       │   │   ├── checkout.tsx     # Residence Address Form & Order Submission
│       │   │   ├── custom-quote.tsx # Mobile Custom Furniture Commission Form
│       │   │   └── orders.tsx       # Live Order History & White-Glove Consignment Tracking
│       │   ├── context/AppContext.tsx# Global Store with Live API Synchronization
│       │   └── constants/data.ts    # Curated Saagwood Furniture Catalog
│       └── package.json
├── infrastructure/
│   └── docker-compose.yml           # PostgreSQL 16 & Redis 7 Container Stack
├── .env.example                     # Environment Configuration Template
└── README.md
```

---

## 3. Security & Role-Based Access Control (RBAC)

The system enforces a **strict backend authorization matrix**. Public user registration only creates accounts with the `CUSTOMER` role. Internal team accounts must be created or invited by an authorized administrator through `/api/v1/members`.

### System Roles Matrix
1. **Super Admin**: Complete unrestricted system access.
2. **Admin**: Operational management across assigned permissions.
3. **Store Manager**: Product catalog, orders, inventory, and customer operations.
4. **Sales Executive**: Bespoke commissions, inquiries, and customer quotations.
5. **Inventory Manager**: Warehouses, stock adjustments, and material ledger.
6. **Order Fulfillment Staff**: Picking, packing, dispatch, and delivery milestones.
7. **Accountant**: Invoices, payment records, and financial statements.
8. **Marketing Manager**: Promotional banners, coupon codes, and campaigns.
9. **Customer Support**: Inquiries, warranty tickets, and repair claims.
10. **Delivery Manager**: Route scheduling, driver assignment, and proofs of delivery.
11. **Customer**: Storefront catalog, cart, checkout, and personal order tracking.

---

## 4. Default Seeded Credentials

The database is seeded with authentic test accounts for local development and QA:

| Portal | Email | Password | Role | Access Level |
|---|---|---|---|---|
| **Admin Dashboard** | `admin@varinafurniture.in` | `Admin@123456` | Super Admin | Full System Access |
| **Admin Dashboard** | `manager@varinafurniture.in` | `Staff@123456` | Store Manager | Catalog, Orders, Inventory |
| **Customer Storefront / Mobile** | `customer@example.com` | `Customer@123456` | Customer | Client Shopping & Orders |

*Active Coupon Vouchers*:
- `LUXURY10`: 10% off on orders over ₹25,000 (Maximum ₹15,000).
- `VARINAWELCOME`: Flat ₹2,500 off on first purchase over ₹20,000.

---

## 5. Development Startup Instructions

### Prerequisites
- Node.js 18+ (tested on Node.js v20.16.0)
- npm 9+
- (Optional) Docker for running PostgreSQL & Redis

### Step 1: Install Dependencies & Setup Database
```bash
# 1. Setup Backend & Seed Database
cd apps/backend
npm install
npx prisma db push
npm run seed

# 2. Setup Storefront
cd ../storefront
npm install

# 3. Setup Admin Dashboard
cd ../admin
npm install

# 4. Setup Expo Mobile Application
cd ../mobile
npm install
```

### Step 2: Start All Applications
Run each in a separate terminal:

```bash
# Terminal 1: Start Backend API (Port 5000)
cd apps/backend
npm run dev

# Terminal 2: Start Customer Web Storefront (Port 3000)
cd apps/storefront
npm run dev

# Terminal 3: Start Executive Admin Dashboard (Port 3001)
cd apps/admin
npm run dev

# Terminal 4: Start Expo Mobile App
cd apps/mobile
npm run start
# Press 'w' for web preview, 'a' for Android emulator, or scan QR code with Expo Go!
```

---

## 6. Port Reference

| Service | Port | URL |
|---|---|---|
| **Backend REST API** | `5000` | http://localhost:5000 (Health: `http://localhost:5000/health`) |
| **Customer Web Storefront** | `3000` | http://localhost:3000 |
| **Executive Admin Dashboard** | `3001` | http://localhost:3001 |
| **Expo Mobile Dev Server** | `8081` | http://localhost:8081 |

---

## 7. Verified Automated Test Suite

Run backend integration tests:
```bash
cd apps/backend
npx tsx test/api.test.ts
```

### Verified Test Results (10 Passed, 0 Failed):
```text
🧪 Starting Automated Backend API Integration Tests...
  ✅ PASS: Health check returns status healthy
  ✅ PASS: GET /api/v1/products returns seeded luxury products
  ✅ PASS: GET /api/v1/categories returns categories with product count
  ✅ PASS: POST /api/v1/auth/login authenticates Super Admin
  ✅ PASS: GET /api/v1/members retrieves internal staff under RBAC permission
  ✅ PASS: POST /api/v1/coupons/validate verifies LUXURY10 voucher
  ✅ PASS: POST /api/v1/checkout/place-order places and persists customer order
  ✅ PASS: POST /api/v1/quotations submits bespoke furniture commission inquiry
  ✅ PASS: GET /api/v1/reports/dashboard returns verified metrics for Admin
  ✅ PASS: PATCH /api/v1/orders/:id/status transitions order through fulfillment lifecycle

🎉 Results: 10 Passed, 0 Failed
```

---

## 8. End-to-End Business Workflows

### 1. Customer Shopping & Checkout Flow
1. Customer visits `http://localhost:3000` or launches the Expo Mobile App.
2. Explores solid Saagwood catalog filtered by room, category, and wood type.
3. Selects variants (finish, fabric, dimensions) and adds to bag.
4. Applies promo code `LUXURY10` (verified server-side).
5. Completes checkout with residence address and preferred payment mode (`TEST_PAY`, Razorpay, or COD).
6. Order is persisted in the database; inventory ledger commits stock reservation.

### 2. Bespoke Furniture Quotation Lifecycle
1. Customer visits `/custom-quote` on Web or Mobile and specifies palace dimensions, room style, and solid Saagwood wood grade.
2. Inquiry record is generated with status `INQUIRY`.
3. Sales Executive reviews request in Admin Dashboard (`http://localhost:3001`), adds pricing breakdown, and sends quotation (`QUOTED`).
4. Client accepts terms (`ACCEPTED`).
5. Admin clicks **Convert to Order** with one click, transitioning the custom commission into an active production job with assigned workshop artisans.

### 3. White-Glove Delivery & Warranty
1. Order fulfillment staff updates milestones (`CONFIRMED` -> `PROCESSING` -> `SHIPPED` -> `OUT_FOR_DELIVERY` -> `DELIVERED`).
2. Consignment is tracked via unique tracking code (e.g. `VAR-WG-49102`).
3. Customer receives delivery confirmation and lifetime warranty certificate deed.

---

## 9. Production Deployment Guidelines

### Containerized Infrastructure (Docker)
To spin up a production PostgreSQL 16 database and Redis 7 cache:
```bash
docker compose -f infrastructure/docker-compose.yml up -d
```

Update `apps/backend/.env`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/varina_furniture?schema=public"
REDIS_URL="redis://localhost:6379"
NODE_ENV="production"
PORT=5000
JWT_SECRET="YOUR_ENTERPRISE_SECRET_KEY_MIN_32_CHARS"
```

Then run production database migrations:
```bash
cd apps/backend
npx prisma migrate deploy
npm run seed
```

### Expo Native Application Build (EAS)
To build standalone Android APK / iOS IPA binaries:
```bash
cd apps/mobile
npm install -g eas-cli
eas login
eas build:configure
eas build --platform all
```

---

## 10. Third-Party Integrations & Optional Services

- **Razorpay**: Configured in `/checkout` with test mode fallback. To activate live Indian UPI/Cards/Netbanking, provide `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
- **Cloudinary / AWS S3**: High-resolution furniture image CDN storage. Configured in `config/env.ts`.
- **Expo Push Notifications**: Delivery and quotation milestone alerts sent to customer devices.
- **Transactional SMTP**: Order confirmation deeds and member invitation emails. Configured via Nodemailer in `apps/backend/src/config/env.ts`.
