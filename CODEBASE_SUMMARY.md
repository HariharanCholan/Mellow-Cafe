# Mellow Café — Codebase Summary & Technical Audit

> **Generated:** December 21, 2026  
> **Repository:** Mellow Café Digital Ordering Platform & Admin Portal  
> **Structure:** npm Workspaces Monorepo (`Client/` + `Server/` + Vercel Serverless Entry `api/index.cjs`)

---

## 1. Executive Summary

**Mellow Café** is a full-stack web application consisting of two primary experiences:

1. **Customer Storefront (`Client/`)**: Interactive categorized menu browsing (loaded dynamically from MongoDB), flavor/variant selection dialogs, persistent shopping cart, scheduled pickup time slots, Razorpay online checkout, automatic PDF invoice generation, and a customer profile with order history, top favorites, and one-click reordering.
2. **Staff & Admin Portal (`/admin/*`)**: Role-based access control (`worker`, `staff`, `admin`, `super_admin`), public access request submissions, email-driven approval and password onboarding with OTP verification, analytics dashboards (Chart.js), live menu/stock CRUD management, and paginated customer order tracking.

---

## 2. System Architecture

```mermaid
flowchart LR
    User["Customer / Staff Browser"]
    Vercel["Vercel Edge & Rewrites (vercel.json)"]
    SPA["React + Vite SPA (Client/dist)"]
    API["Express 5 Serverless API (api/index.cjs -> Server/app.cjs)"]
    Mongo[("MongoDB (Mongoose)")]
    Firebase["Firebase Auth (Google OAuth)"]
    Razorpay["Razorpay Payment Gateway"]
    Gmail["Gmail SMTP (Nodemailer)"]
    PDF["PDFKit Invoices (Server/invoices or /tmp)"]

    User --> Vercel
    Vercel --> SPA
    Vercel --> API
    SPA --> Firebase
    SPA --> Razorpay
    SPA --> API
    API --> Mongo
    API --> Razorpay
    API --> Gmail
    API --> PDF
```

### Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Core** | React 18, Vite 7, React Router DOM v6 |
| **UI & Styling** | Tailwind CSS 3, Radix UI (`dialog`, `label`, `radio-group`, `slot`, `toast`), Lucide Icons, Framer Motion |
| **Charts & SEO** | Chart.js 4, React Helmet |
| **Backend Core** | Node.js (CommonJS `.cjs`), Express 5, Mongoose 9 |
| **Auth & Security** | `bcryptjs`, `jsonwebtoken` (JWT), Firebase Auth (Client) + `firebase-admin` (Server config) |
| **Payments & Docs** | Razorpay Node SDK + Checkout.js, PDFKit, Nodemailer (Gmail) |
| **Hosting / Routing** | Vercel (`@vercel/static-build` + `@vercel/node` via `vercel.json`) |

---

## 3. Repository Structure

```text
Mellow Cafe project official/
├── api/
│   └── index.cjs                      # Vercel serverless entry exporting Server/app.cjs
├── Client/
│   ├── index.html                     # Loads Razorpay checkout.js & Google reCAPTCHA script
│   ├── package.json                   # Frontend dependencies & Vite scripts
│   ├── vite.config.js                 # Vite config, '@' alias, dev visual-editor plugins
│   ├── public/.htaccess               # SPA rewrite rules for Apache
│   └── src/
│       ├── App.jsx                    # Route tree & RootWrapper (session splash redirect)
│       ├── main.jsx                   # Context provider hierarchy (Auth -> Menu -> Cart)
│       ├── firebase.js                # Firebase client init, Google provider, reCAPTCHA helper
│       ├── config/api.js              # API_BASE_URL & JWT-attaching authFetch() helper
│       ├── contexts/
│       │   ├── AuthContext.jsx        # User session, role flags (isAdmin, isSuperAdmin, isStaff)
│       │   ├── CartContext.jsx        # Cart items, quantities, totals (localStorage: mellow-cart)
│       │   └── MenuContext.jsx        # Fetches /api/menu/all on mount
│       ├── components/
│       │   ├── Layout.jsx             # Sticky navbar (Cart badge, Profile, Logout) & footer
│       │   ├── AdminRoute.jsx         # Guards /admin/dashboard using AuthContext.isStaff
│       │   ├── FlavorDialog.jsx       # Radix Dialog for selecting item options/flavors
│       │   └── ui/                    # Reusable Radix + Tailwind primitives
│       ├── data/
│       │   ├── menu.js                # Legacy static menu data (superseded by MongoDB)
│       │   └── menuData.js            # Legacy alternate menu data (unused)
│       └── pages/
│           ├── SplashPage.jsx         # 2.5s animated splash screen & initial redirect
│           ├── LandingPage.jsx        # Unrouted legacy animated landing page
│           ├── LoginPage.jsx          # Local login, Google OAuth, links to Admin Portal
│           ├── SignupPage.jsx         # Registration with 6-digit email OTP verification
│           ├── HomePage.jsx           # Category grid with Unsplash category banners
│           ├── CategoryPage.jsx       # Item cards, stock badges, add-to-cart / FlavorDialog
│           ├── CartPage.jsx           # Cart review, pickup time selector, Razorpay checkout
│           ├── OrderConfirmationPage.jsx # Confirmation view (contains duplicate order POST bug)
│           ├── ProfilePage.jsx        # User details, top 3 favorites, order history & reorder
│           └── admin/
│               ├── AdminLoginPage.jsx          # Staff/admin login screen
│               ├── AdminRequestPage.jsx        # Public form to request staff/admin access
│               ├── AdminSetupPasswordPage.jsx  # Invite link + OTP + password setup flow
│               ├── AdminDashboard.jsx          # Tabbed admin shell (4 tabs)
│               ├── adminDashboard.css          # Custom admin portal styles
│               └── tabs/
│                   ├── AnalyticsTab.jsx            # KPI cards, Top Items bar, 30d Revenue line
│                   ├── StockMenuTab.jsx            # Search, inline price/stock edit, add/delete
│                   ├── OrdersTab.jsx               # Paginated customer order table
│                   ├── AccessRequestsTab.jsx       # Approve/reject, role updates, revoke/delete
│                   └── ProductPopularityChart.jsx  # Unused legacy chart component
├── Server/
│   ├── app.cjs                        # Express app setup, CORS, DB middleware, route mounting
│   ├── server.cjs                     # Local HTTP server (default port 5000)
│   ├── package.json                   # Backend dependencies
│   ├── config/
│   │   ├── db.cjs                     # Cached Mongoose connection helper for serverless
│   │   └── firebaseAdmin.cjs          # Firebase Admin SDK initializer (from env vars)
│   ├── middleware/
│   │   └── auth.cjs                   # verifyToken (JWT) & requireRole(...roles)
│   ├── models/
│   │   ├── User.cjs                   # Accounts & roles (user, worker, staff, admin, super_admin)
│   │   ├── Category.cjs               # Menu category metadata & display order
│   │   ├── MenuItem.cjs               # Menu items (itemId, categoryId, price, stock, size, options)
│   │   ├── Orders.cjs                 # Order records (userEmail, items, total, timestamp)
│   │   ├── AdminRequest.cjs           # Staff/admin access requests & invite setup tracking
│   │   └── googleUserModel.cjs        # Legacy Google-only user schema
│   ├── routes/
│   │   ├── authroutes.cjs             # Register, login, Google login
│   │   ├── otpRoutes.cjs              # Send & verify email OTP
│   │   ├── menuRoutes.cjs             # Public menu read endpoints
│   │   ├── order_routes.cjs           # Direct order placement
│   │   ├── paymentRoutes.cjs          # Razorpay order creation, signature check, PDF invoice
│   │   ├── profile_routes.cjs         # User profile & order history by email
│   │   ├── adminRoutes.cjs            # Access requests, onboarding, analytics, menu CRUD, orders
│   │   └── generateInvoice.cjs        # Unused duplicate of utils/generateInvoice.cjs
│   ├── utils/
│   │   ├── mailer.cjs                 # Gmail Nodemailer transporter wrapper
│   │   └── generateInvoice.cjs        # PDFKit invoice generator (local + os.tmpdir fallback)
│   ├── scripts/
│   │   └── seedMenu.cjs               # One-off script to seed Category & MenuItem collections
│   └── invoices/                      # Sample generated PDF invoices
├── package.json                       # Root workspace config & hoisted dependencies
├── vercel.json                        # Vercel builds & rewrites
└── .gitignore                         # Ignores node_modules, .env, dist, firebase-service-account.json
```

---

## 4. Database Models (MongoDB / Mongoose)

| Model | File | Key Fields |
| :--- | :--- | :--- |
| **User** | `Server/models/User.cjs` | `name`, `email` (unique), `phone`, `password` (bcrypt hash), `provider` (`local` \| `google`), `picture`, `role` (`user` \| `worker` \| `staff` \| `admin` \| `super_admin`) |
| **Category** | `Server/models/Category.cjs` | `id` (slug, unique), `name`, `description`, `image`, `order` |
| **MenuItem** | `Server/models/MenuItem.cjs` | `itemId` (Number, unique), `categoryId`, `name`, `price`, `stock`, `size`, `options` (`[String]`) |
| **Order** | `Server/models/Orders.cjs` | `userEmail`, `items` (`Array`), `total` (`Number`), `timestamp` (`Date`) |
| **AdminRequest** | `Server/models/AdminRequest.cjs` | `name`, `email`, `reason`, `status` (`pending` \| `approved` \| `rejected` \| `revoked`), `assignedRole`, `isPasswordSet`, `setupCompletedAt`, timestamps |
| **GoogleUser** *(legacy)* | `Server/models/googleUserModel.cjs` | `name`, `email` (unique), `picture`, `createdAt` |

---

## 5. Backend API Reference

### Authentication & OTP
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Registers a `local` user with bcrypt-hashed password |
| `POST` | `/api/auth/login` | Public | Validates credentials, returns 7-day JWT + user object |
| `POST` | `/api/auth/google-login` | Public | Upserts Google user by email, returns 7-day JWT |
| `POST` | `/send-otp` | Public | Generates 6-digit OTP, emails it, returns 5-minute signed JWT |
| `POST` | `/verify-otp` | Public | Verifies submitted OTP against the signed JWT |

### Menu, Orders, Payments & Profile
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/menu/categories` | Public | Returns all categories sorted by `order` |
| `GET` | `/api/menu/items/:categoryId` | Public | Returns items in a category sorted by `itemId` |
| `GET` | `/api/menu/all` | Public | Returns `{ categories, items }` map in one request |
| `POST` | `/api/order` | Public | Creates an `Order` document after checking user existence |
| `POST` | `/api/payment/create-order` | Public | Creates a Razorpay order in INR (`amount * 100` paise) |
| `POST` | `/api/payment/verify` | Public | Verifies Razorpay HMAC-SHA256 signature, saves order, generates PDF invoice |
| `GET` | `/api/profile/:email` | Public | Fetches profile data from `User` (falls back to `GoogleUser`) |
| `GET` | `/api/profile/orders/:email` | Public | Returns a user's orders sorted newest-first |
| `GET` | `/invoices/:file` | Public | Serves generated PDF invoices from `Server/invoices` or `os.tmpdir()/invoices` |
| `GET` | `/api/health` | Public | Health check returning `{ status: "ok", timestamp }` |

### Admin & Staff Portal (`/api/admin`)
| Method | Endpoint | Required Role | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/request` | Public | Submits an admin/staff access request |
| `GET` | `/api/admin/verify-setup-token` | Public (invite JWT) | Validates onboarding token & checks one-time usage |
| `POST` | `/api/admin/setup-password` | Public (invite JWT) | Sets password, upserts user with assigned role, returns login JWT |
| `GET` | `/api/admin/requests` | `super_admin` | Lists all access requests |
| `POST` | `/api/admin/requests/:id/approve` | `super_admin` | Approves request, assigns role, emails setup link |
| `POST` | `/api/admin/requests/:id/reject` | `super_admin` | Marks request `rejected` |
| `POST` | `/api/admin/requests/:id/change-role` | `super_admin` | Updates role on `AdminRequest` + `User`, sends notification email |
| `POST` | `/api/admin/requests/:id/revoke` | `super_admin` | Marks `revoked`, deletes `User` record, sends revocation email |
| `GET` | `/api/admin/stats` | `admin`, `super_admin` | Total orders/revenue, today/week/month counts, peak hours, top 10 items, 30d revenue |
| `GET` | `/api/admin/menu` | `worker`, `staff`, `admin`, `super_admin` | Lists all menu items for dashboard table |
| `POST` | `/api/admin/menu` | `admin`, `super_admin` | Creates a new menu item with auto-incremented `itemId` |
| `PUT` | `/api/admin/menu/:itemId` | `admin`, `super_admin` | Updates `price` and/or `stock` |
| `DELETE` | `/api/admin/menu/:itemId` | `admin`, `super_admin` | Deletes a menu item |
| `GET` | `/api/admin/orders` | `staff`, `admin`, `super_admin` | Paginated customer orders (`page`, `limit`) |

---

## 6. Frontend Routes & State Flow

| Route | Component | Access / Notes |
| :--- | :--- | :--- |
| `/splash` | `SplashPage` | Shown once per browser session (`sessionStorage.splashShown`); auto-redirects after 2.5s |
| `/login` | `LoginPage` | Local + Google OAuth login, plus links to `/admin-request` and `/admin-login` |
| `/signup` | `SignupPage` | Local registration requiring email OTP verification + Google Sign-Up button |
| `/` | `Layout` → `HomePage` | Main menu category grid |
| `/category/:categoryId` | `Layout` → `CategoryPage` | Category item list, stock indicators, flavor picker |
| `/cart` | `Layout` → `CartPage` | Cart editing, pickup slot picker, Razorpay checkout trigger |
| `/order-confirmation` | `Layout` → `OrderConfirmationPage` | Post-checkout confirmation page |
| `/profile` | `Layout` → `ProfilePage` | Profile details, top 3 favorite items, collapsible order history + reorder actions |
| `/admin-request` | `AdminRequestPage` | Public form to request staff/admin portal access |
| `/admin-login` | `AdminLoginPage` | Login screen checking for `worker`/`staff`/`admin`/`super_admin` roles |
| `/admin/setup-password` | `AdminSetupPasswordPage` | Email invite link handler (OTP + password creation) |
| `/admin/dashboard` | `AdminRoute` → `AdminDashboard` | Protected 4-tab portal (Analytics, Stock & Menu, Orders, Access Requests) |

---

## 7. Technical Audit: Findings & Prioritized Remediation

### P0 — Critical Security Issues

1. **Forgeable Google Login & Super-Admin Privilege Escalation** (`Server/routes/authroutes.cjs:107-139`)
   - **Issue:** `POST /api/auth/google-login` trusts `{ email, name, picture }` directly from the request body without verifying a Firebase ID token. Because `signTokenForUser()` automatically promotes the hardcoded `SUPER_ADMIN_EMAIL`, anyone can send that email in `req.body` and obtain a valid `super_admin` JWT.
   - **Fix:** Send `await result.user.getIdToken()` from the client and verify it server-side with `firebaseAdmin.verifyIdToken(idToken)` in `Server/config/firebaseAdmin.cjs`.

2. **Plaintext OTP Exposed in Client-Readable JWT & Bypassable Admin Setup OTP** (`Server/routes/otpRoutes.cjs:24-37`, `Server/routes/adminRoutes.cjs:104-114`)
   - **Issue:** `/send-otp` puts the raw 6-digit `otp` inside an unencrypted JWT returned to the client; anyone can Base64-decode the JWT payload to read the OTP without checking email. Additionally, `/api/admin/setup-password` only validates OTP if `otp && otpToken` are passed.
   - **Fix:** Store a bcrypt/SHA-256 hash of the OTP (or store OTP records server-side in MongoDB with a 5-minute TTL index) and enforce required OTP verification on `/api/admin/setup-password`.

3. **Inconsistent JWT Secret Fallbacks** (`Server/routes/otpRoutes.cjs:7` vs. `Server/middleware/auth.cjs:3`, `authroutes.cjs:9`, `adminRoutes.cjs:12`)
   - **Issue:** `otpRoutes.cjs` falls back to `"your_secret_key"`, whereas all other auth files fall back to `"supersecretkey"`. If `JWT_SECRET` is unset, OTP tokens issued by `/send-otp` fail validation inside `/api/admin/setup-password`.
   - **Fix:** Centralize `JWT_SECRET` in one config module and fail fast in production if `process.env.JWT_SECRET` is missing.

4. **Unauthenticated Customer & Payment Endpoints + Client-Trusted Amount** (`Server/routes/profile_routes.cjs`, `order_routes.cjs`, `paymentRoutes.cjs`)
   - **Issue:** Any caller can query `/api/profile/:email` or `/api/profile/orders/:email` without a token, and `/api/payment/create-order` trusts the `amount` sent by the browser instead of calculating totals from `MenuItem` prices in MongoDB. Also, a Razorpay key is hardcoded in `Client/src/pages/CartPage.jsx:31`.
   - **Fix:** Protect profile/order/payment routes with `verifyToken` (using `req.user.email`), compute order totals server-side from DB item prices, and move the Razorpay key ID to `VITE_RAZORPAY_KEY_ID`.

---

### P1 — High-Impact Functional Bugs

1. **Razorpay Order Fields Stripped by Mongoose Schema + Hardcoded Localhost Invoice URL** (`Server/routes/paymentRoutes.cjs:57-71`, `Server/models/Orders.cjs:3-8`, `Server/utils/generateInvoice.cjs:24-47`)
   - **Issue:**
     - `paymentRoutes.cjs` saves `{ items, totalAmount, paymentId, userEmail }`, but `Orders.cjs` only defines `{ userEmail, items, total, timestamp }`. Strict mode drops `totalAmount` and `paymentId`, leaving `total` undefined (breaking analytics revenue totals and causing `OrdersTab.jsx` to show `₹0` and `pending`).
     - `invoiceUrl` is hardcoded to `http://localhost:5000/invoices/${invoiceFile}`, which breaks in production/Vercel.
     - `generateInvoice()` returns before the async PDFKit write stream finishes (`finish` event), risking incomplete/404 downloads.
   - **Fix:** Extend `OrderSchema` with `paymentId`, `paymentStatus`, `pickupTime`, and save `total: totalAmount`; derive invoice URL from the request origin (or return relative `/invoices/...`); await the PDF write stream `finish` event (or stream the PDF directly / upload to object storage for serverless).

2. **Duplicate / Broken Order Submission on Confirmation Page** (`Client/src/pages/OrderConfirmationPage.jsx:12-33`)
   - **Issue:** `CartPage.jsx` saves the order during `/api/payment/verify`, clears the cart, and navigates to `/order-confirmation`. `OrderConfirmationPage.jsx` then fires a second `POST /api/order` with an empty `cartItems` array and `totalAmount` (which is `undefined` because `CartContext` exposes `cartTotal`).
   - **Fix:** Remove the duplicate `POST /api/order` effect from `OrderConfirmationPage.jsx` and pass order summary details via router `location.state`.

3. **Mismatched `localStorage` Keys Across Auth, Layout, Splash & Cart** (`AuthContext.jsx`, `CartContext.jsx`, `Layout.jsx`, `SplashPage.jsx`, `CartPage.jsx`)
   - **Issue:** `AuthContext` manages `mellowCafeUser` and `mellowCafeToken` (and removes `mellowCafeCart`, whereas `CartContext` uses `mellow-cart`). Meanwhile, `Layout.jsx`, `SplashPage.jsx`, and `CartPage.jsx` still read/delete legacy `userEmail` and `user` keys:
     - Clicking **Logout** in the navbar does not log the user out of `AuthContext`.
     - `SplashPage` never sees a logged-in user and always redirects to `/login`.
     - `CartPage` always submits `guest@mellowcafe.com` as `userEmail`.
   - **Fix:** Read `user` and call `logout()` from `useAuth()` consistently across `Layout.jsx`, `SplashPage.jsx`, and `CartPage.jsx`, and align the cart storage key (`mellow-cart`).

4. **Menu Item `id` Collision & Empty `FlavorDialog` Trigger** (`Client/src/pages/CategoryPage.jsx:77-106`, `Client/src/contexts/CartContext.jsx:24`)
   - **Issue:**
     - MongoDB `MenuItem` objects have `itemId` and `_id`, not `id`. In `CategoryPage.jsx` (`key={item.id}`) and `CartContext.jsx` (`cartId = item.id`), `item.id` is `undefined`, causing all non-option items to merge into a single cart entry.
     - `MenuItem.options` defaults to `[]` (truthy), so `item.options ? <FlavorDialog ...>` opens an empty flavor dialog on every item.
   - **Fix:** Use `item.itemId ?? item._id` as the item identifier/key, and guard `FlavorDialog` with `item.options?.length > 0`.

5. **Google Sign-Up Does Not Sync User to MongoDB** (`Client/src/pages/SignupPage.jsx:49-60`)
   - **Issue:** `handleGoogleSignup` calls Firebase `signInWithPopup` and redirects to `/login` without calling `/api/auth/google-login`.
   - **Fix:** Reuse the same `/api/auth/google-login` flow as `LoginPage.jsx` and log the user in directly.

---

### P2 — Admin UX, Packaging & Codebase Hygiene

1. **Admin Invite Token Expiry Mismatch** (`Server/routes/adminRoutes.cjs:230-273`): JWT is signed with `expiresIn: "1d"`, while the comment and approval email state **7 days**.
2. **Role-Filtered Admin Dashboard Tabs** (`Client/src/pages/admin/AdminDashboard.jsx:10-15`): All 4 tabs render for every staff role, causing `403` errors when `worker`/`staff` users open `Analytics` or `Access Requests` (or edit/delete items in `Stock & Menu`). Filter visible tabs and action buttons using `user.role`.
3. **Misplaced Workspace Dependencies**:
   - `Client/package.json` contains backend-only packages (`express`, `express-session`, `mongoose`, `bcrypt`, `bcryptjs`, `firebase-admin`, `cors`, `dotenv`).
   - `Server/package.json` is missing `jsonwebtoken` and `nodemailer` (currently relying on hoisting from root `package.json`).
4. **Dead / Legacy Files & Repo Bloat**:
   - Unused files: `Server/routes/generateInvoice.cjs`, `Client/src/pages/LandingPage.jsx`, `Client/src/pages/admin/tabs/ProductPopularityChart.jsx`, `Client/src/data/menu.js`, `Client/src/data/menuData.js`, `Server/models/googleUserModel.cjs`.
   - Large generated text dumps at repo root (`structure.txt` ~1.75 MB, `folder_structure.txt` ~810 KB) and sample PDFs in `Server/invoices/` can be removed and added to `.gitignore`.
   - *Note:* Sensitive local files (`Server/.env` and `firebase-service-account.json`) are properly ignored in `.gitignore`.
