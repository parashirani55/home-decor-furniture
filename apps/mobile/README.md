# Home Decor Furniture — Mobile Application (React Native + Expo)

A mobile application for **Home Decor Furniture** (Rajkot, Gujarat • Est. 2020), built with **React Native**, **Expo SDK 57**, **Expo Router**, and **TypeScript**.

The application connects directly to the existing backend API, authentication system, database, and business logic without modifying any backend or website files.

---

## 1. Architecture & Design

- **Framework**: React Native 0.86 with Expo SDK 57
- **Routing**: File-based Expo Router (`src/app`)
- **Language**: TypeScript (`tsconfig.json`)
- **Backend Communication**: Centralized API service (`src/services/api.ts`) connecting to the shared backend (`apps/backend`)
- **Storage & State**: Cross-platform persistent storage (`src/services/storage.ts`) with `expo-secure-store` for sensitive tokens and global context (`src/context/AppContext.tsx`)
- **Branding**: Heritage luxury aesthetic with warm beige (`#F8F6F2`), charcoal (`#14161B`), and signature maroon (`#811812`).

---

## 1.1. Mobile App vs. Website Frontend Differentiation

| Architecture Dimension | Next.js Web Storefront (`apps/storefront`) | Expo Mobile App (`apps/mobile`) |
| :--- | :--- | :--- |
| **Directory Isolation** | Isolated in `apps/storefront/` | Isolated in `apps/mobile/` |
| **Component System** | React DOM / HTML / Web CSS | Pure React Native (`View`, `Text`, `TouchableOpacity`, `Modal`, `FlatList`) |
| **Navigation Model** | Next.js App Router (Browser URL / Web Header) | Expo Router Native Stack (`slide_from_right`, Native Bottom Tabs, Safe Area Insets) |
| **Notifications** | SweetAlert2 (Web DOM) | Native SweetAlert Modal Provider (`SweetAlert.tsx`) with animated badges |
| **Session Persistence** | Web Cookies / `localStorage` | `expo-secure-store` (Encrypted Keychain / Keystore) & sanitized `AsyncStorage` |
| **Touch Interaction** | Desktop Mouse / Hover / Click | 40–48px Touch Targets, Active Opacity feedback, Double-tap throttling (400ms) |
| **Payment Rules** | Multi-method Web Gateway / Invoices | Strictly Cash on Delivery (COD) Store Workshop Pickup in Rajkot |
| **Shared Backend** | `apps/backend` (Express + Prisma, Port 5000) | `apps/backend` (Express + Prisma, Port 5000) — **Same DB & Single Source of Truth** |
| **Order & Quote Sync** | Viewable in Web Admin & Storefront | Real-time synchronized with backend; mobile orders and quotes appear immediately in Admin |

---

## 2. Feature Inventory & Backend API Mapping

| Mobile Screen / Feature | Route | Backend API Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Catalog Feed & Search** | `/home` | `GET /api/v1/products?limit=350`<br>`GET /api/v1/categories` | Real-time catalog feed, keyword search, category filter chips, and store pickup notices. |
| **Explore Collections** | `/explore` | `GET /api/v1/categories` | Artisanal collection categories with piece counts and direct navigation. |
| **Category Products** | `/category/[id]` | `GET /api/v1/products` | Grid of handcrafted pieces filtered by category ID or slug. |
| **Product Details & Gallery** | `/product/[id]` | `GET /api/v1/products/:id`<br>`GET /api/v1/reviews?productId=...` | Multi-image thumbnail gallery, wood specs, store pickup policy, reviews list, and WhatsApp enquiry. |
| **Customer Reviews** | `/product/[id]` modal | `POST /api/v1/reviews` | Verified client review submission with 1–5 star ratings and comments. |
| **Shopping Bag** | `/cart` | `POST /api/v1/coupons/validate` | Bag management, item quantity stepper, price calculation, coupon validation (`LUXURY10`, etc.). |
| **Store Pickup Checkout** | `/checkout` | `POST /api/v1/checkout/place-order` | Store workshop pickup order placement (Rajkot workshop, zero delivery fee), billing details. |
| **Bespoke Furniture Inquiry** | `/custom-quote` | `POST /api/v1/quotations` | Custom Saagwood furniture commission inquiry (room, dimensions, wood type, finish, notes). |
| **Quotations Management** | `/quotations` | `GET /api/v1/quotations` | View submitted custom furniture quotes with statuses (`SUBMITTED`, `ESTIMATED`, `ACCEPTED`). |
| **Order History & Invoices** | `/orders` | `GET /api/v1/orders`<br>`GET /api/v1/orders/:id/invoice` | Commission status pipeline (Confirmed → Crafted → Workshop → Completed) and official Warranty Deed invoice modal. |
| **Saved Wishlist** | `/wishlist` | Local storage synced | Bookmarked solid Saagwood pieces with quick Add to Bag and WhatsApp coordination. |
| **Client Authentication** | `/auth/login` | `POST /api/v1/auth/login` | Secure JWT client sign-in with quick-fill demo accounts and persistent sessions. |
| **Client Registration** | `/auth/register` | `POST /api/v1/auth/register` | Customer sign-up with contact info, optional B2B company/GST details, and initial address. |
| **Account & Profile** | `/account` | `GET /api/v1/auth/me`<br>`PUT /api/v1/auth/profile`<br>`POST /api/v1/auth/address` | Profile viewer, edit profile modal, saved addresses, workshop contact, and logout. |

---

## 3. Environment Configuration

The mobile app reads the backend URL from the environment variable:

```bash
EXPO_PUBLIC_API_URL
```

### Defaults:
- **Default (Production Cloud)**: `https://varina-api.onrender.com/api/v1` (connected directly to the live admin dashboard at `https://varina-admin.vercel.app/` and storefront)
- **Local Dev Override**: If you wish to run against your local `apps/backend`, create a `.env` file in `apps/mobile`:
```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api/v1
# Or for physical mobile device over LAN:
# EXPO_PUBLIC_API_URL=http://<YOUR_LOCAL_IP>:5000/api/v1
```

---

## 4. How to Run Locally

### Step 1: Start the Backend (if not already running)
```bash
cd apps/backend
npm run dev
```
*(The backend runs on port 5000).*

### Step 2: Install Mobile Dependencies
```bash
cd apps/mobile
npm install
```

### Step 3: Start Expo Development Server
```bash
npx expo start
```

### Step 4: Run the App
- **On Physical Android/iOS Device**:
  1. Install **Expo Go** from Google Play Store or Apple App Store.
  2. Make sure your phone is connected to the **same Wi-Fi network** as your computer.
  3. Scan the QR code displayed in the terminal using Expo Go (or the Camera app on iOS).
- **On Web**:
  Press `w` in the terminal to open the web preview in your browser.
- **On Android Emulator**:
  Press `a` in the terminal.
- **On iOS Simulator**:
  Press `i` in the terminal.

---

## 5. Verification & Testing

- **TypeScript Verification**:
  ```bash
  npx tsc --noEmit
  ```
  *(Completed with 0 errors).*
- **Expo Bundling Verification**:
  ```bash
  npx expo export -p android --no-bytecode
  ```
  *(Successfully compiled 1,328 modules and generated bundle without errors).*

---

## 6. Workshop Contact & Concierge Support

- **Workshop Location**: Opp. Shiv Krupa Weigh Bridge, Khad Pith Grass Market, Bapu Nagar, Rajkot, Gujarat 360002
- **Direct WhatsApp Concierge**: +91 76003 20003
- **Email**: contact@homedecorfurniture.in
