# Runway Era — Full-Stack Fashion E-Commerce Platform

Runway Era is a MERN-stack fashion storefront, admin dashboard, and REST API organized as three independent applications inside one repository.

**Live Storefront:** [https://runwayera.vercel.app](https://runwayera.vercel.app)

---

## Architecture & Tech Stack

| App | Purpose | Stack | Dev Port |
| --- | --- | --- | --- |
| `frontend/` | Customer storefront | React 18, Vite 6, Redux Toolkit, React Router 7, Tailwind CSS v4, `motion`, `lucide-react`, Axios | `5173` |
| `admin/` | Admin studio & analytics | React 19, Vite 6, React Router 7, Tailwind CSS v4, Recharts, `lucide-react`, Axios | `5174` |
| `backend/` | REST API server | Node.js (ESM), Express 4, MongoDB / Mongoose 8, JWT, Bcrypt, Multer, Cloudinary, Helmet, `express-rate-limit`, Stripe | `1000` (or `PORT`) |

### Repository Layout

```text
fashion-store/
├── frontend/                  # Customer storefront (JS/JSX, Tailwind v4)
│   ├── public/                # og-image.jpg, robots.txt, sitemap.xml, logo assets
│   ├── components.json        # Registry config (Aceternity UI, tsx: false)
│   └── src/
│       ├── components/        # Navbar, Hero, SearchBar, Footer, Homepage sections
│       │   ├── ui/            # Button, Input, Textarea, Badge, Modal, Skeleton, Spinner, Divider, SectionHeading, Toast
│       │   ├── layout/        # Container
│       │   ├── products/      # ProductCard
│       │   ├── animations/    # motionPresets, FadeIn, StaggerGroup, ImageReveal, PageTransition
│       │   ├── aceternity/    # Spotlight, TextGenerateEffect, CardHoverEffect
│       │   └── common/        # ErrorBoundary, JsonLd
│       ├── features/          # Redux Toolkit slices (auth, cart, collections, search, currency)
│       ├── hooks/             # useReducedMotion, useDocumentMeta
│       ├── lib/               # utils (cn), recentlyViewed
│       ├── pages/             # Home, Collection, Product, Cart, PlaceOrder, Orders, Login, Verify, About, Contact, PrivacyPolicy, Terms
│       ├── styles/            # tokens.css (CSS variables + Tailwind v4 @theme inline)
│       └── utils/             # productUtils, imageUtils (Cloudinary transforms), errorMonitor
├── admin/                     # Admin studio (JS/JSX, React 19, Tailwind v4)
│   └── src/
│       ├── components/        # Dashboard, Navbar, Sidebar, Login, Loader, ui/{Pagination,ConfirmModal,StatusBadge,ErrorBoundary}
│       └── pages/             # Home, AddProduct, ListProduct, Orders
└── backend/                   # Express + Mongoose API (ESM)
    └── src/
        ├── controllers/       # user, product, cart, order, dashboard
        ├── db/                # db.js (connects to storedb)
        ├── middlewares/       # auth, adminAuth, error, multer, requestLogger
        ├── models/            # User, Product, Cart, Order
        ├── routes/            # user, product, cart, order, dashboard
        └── utils/             # ApiError, ApiResponse, AsyncHandler, cloudinary
```

---

## Features Implemented

### Storefront (`frontend/`)
- 3-chapter interactive editorial hero (`Bricolage Grotesque` + `Outfit` typography), kinetic marquee, asymmetric featured edits, filterable New Arrivals, interactive campaign look switcher, lead bestseller spotlight, hover-reveal department directory, and editorial brand story.
- Slide-down catalog search overlay with debounced live suggestions (thumbnails, category, price).
- Collection browsing with URL-synced filters (`category`, `type`, `size`, min/max `price`, `sort`, `q`), active chips, and mobile filter drawer.
- Product detail page with thumbnail gallery, click-to-zoom lightbox (keyboard arrows + Escape), size validation, quantity stepper, factual accordions, related items, and `localStorage`-backed recently viewed items.
- Persistent MongoDB cart hydrated on app boot, animated removal, order summary, Cash on Delivery (COD) checkout, existing Stripe Checkout redirect integration (sandbox), and grouped order history with snapshot fallbacks.
- Customer authentication (register/login/logout, JWT expiry, password visibility toggle).
- SEO metadata, Open Graph & Twitter Card tags, dynamic per-route `<title>` / `<meta>` / canonical URLs, Schema.org `Organization`, `WebSite`, and `Product` JSON-LD, `robots.txt`, and `sitemap.xml`.
- Route-level lazy loading, Cloudinary `f_auto,q_auto` transforms, Error Boundary, and optional error beacon (`VITE_ERROR_REPORTING_URL`).

### Admin Studio (`admin/`)
- JWT-authenticated login/logout with password visibility toggle.
- Analytics dashboard (paid revenue, order count, customers, products, Revenue/Orders toggle chart, category distribution, top products, recent orders).
- Add Product form with 4-slot image upload, size selection, bestseller toggle, preview cleanup, and duplicate-submit protection.
- Product list with debounced search, category/type filters, sorting, memoized rows, pagination (`10` / `20` / `50`), and delete confirmation modal.
- Orders management with status tabs + counts, payment filter, debounced search, pagination (`8` / `16` / `32`), and inline status updates with targeted state updates.
- *(Note: User/role management UI is not currently implemented.)*

### Backend (`backend/`)
- Express REST API with Helmet security headers, CORS allowlist, global + auth-specific rate limiting, structured JSON request logging (`X-Request-Id`), centralized error handling, and graceful shutdown.
- Health check endpoint: `GET /api/v1/health`.
- Server-side COD pricing, product/size/quantity validation, and order item snapshots (`name`, `price`, `image`).
- Customer registration forces `role: "user"` (ignores client-supplied `role`). Admin JWTs use `{ sub: "admin", role: "admin" }` with expiry (no credentials in payload).
- Populated cart responses on all mutation endpoints and empty cart (`200`) for new users.

---

## Local Setup

### Prerequisites
- Node.js `>= 20` (tested on `v22.13.1`) and npm `>= 10`
- MongoDB Atlas or local MongoDB instance
- Cloudinary account (for uploading product images)

### 1. Clone & configure environment variables

```bash
git clone https://github.com/lokeshverma21/runway-era-website.git
cd runway-era-website
```

Copy each `.env.example` to `.env` and fill in real values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp admin/.env.example admin/.env
```

### 2. Install dependencies & run

Run each app in its own terminal:

```bash
# Terminal 1 — Backend API (http://localhost:1000)
cd backend
npm install
npm run dev       # or `npm start` for production mode

# Terminal 2 — Customer Storefront (http://localhost:5173)
cd frontend
npm install
npm run dev

# Terminal 3 — Admin Studio (http://localhost:5174)
cd admin
npm install
npm run dev
```

---

## API Reference (`/api/v1`)

| Prefix | Method & Route | Auth | Purpose |
| --- | --- | --- | --- |
| `/health` | `GET /api/v1/health` | Public | Liveness & DB readiness check |
| `/users` | `POST /register` | Public (rate-limited) | Register customer (`role` forced to `"user"`) |
| `/users` | `POST /login` | Public (rate-limited) | Customer login (returns JWT) |
| `/users` | `POST /admin` | Public (rate-limited) | Admin login (returns JWT `{ sub: "admin", role: "admin" }`) |
| `/products` | `GET /list` | Public | List all products |
| `/products` | `POST /single` | Public | Fetch single product by `productId` |
| `/products` | `POST /add` | Admin Bearer | Create product (`multipart/form-data`, `image1`–`image4`) |
| `/products` | `POST /remove` | Admin Bearer | Delete product by `id` |
| `/cart` | `GET /get` | User Bearer | Fetch populated cart (returns empty array if none) |
| `/cart` | `POST /add` | User Bearer | Add item + size (returns populated cart) |
| `/cart` | `POST /update` | User Bearer | Update quantity (or remove if `0`) |
| `/cart` | `POST /remove` | User Bearer | Remove item + size |
| `/orders` | `POST /place-order` | User Bearer | Place COD order (server-side pricing + snapshot) |
| `/orders` | `POST /place-order-stripe` | User Bearer | Create Stripe Checkout session *(sandbox — see note below)* |
| `/orders` | `POST /verifyStripe` | User Bearer | Verify Stripe redirect *(sandbox — see note below)* |
| `/orders` | `POST /place-order-razorpay` | User Bearer | Returns `501 Not Implemented` |
| `/orders` | `GET /userorder` | User Bearer | Customer order history |
| `/orders` | `GET /list` | Admin Bearer | All orders (newest first, populated) |
| `/orders` | `POST /status` | Admin Bearer | Update order status enum |
| `/dashboard` | `GET /` | Admin Bearer | Store KPIs, monthly paid sales/orders, categories, top products, recent orders |

---

## Deployment (Vercel)

Each folder contains its own `vercel.json`:
- **`frontend/`:** Vite SPA rewrite to `/index.html`. Build command: `npm run build`, Output dir: `dist`. Set `VITE_BACKEND_URL` (and optional `VITE_ERROR_REPORTING_URL`).
- **`admin/`:** Vite SPA rewrite to `/index.html`. Build command: `npm run build`, Output dir: `dist`. Set `VITE_BACKEND_URL`.
- **`backend/`:** `@vercel/node` entry at `src/index.js`. Set all variables from `backend/.env.example`, including `NODE_ENV=production` and comma-separated `CORS_ORIGIN` matching both deployed frontend and admin URLs.

---

## Production Readiness Notes

Before taking real customer payments or traffic, address these intentionally deferred items:
- **Stripe webhook & verification:** Current Stripe checkout (`placeOrderStripe` / `verifyStripe`) uses an older sandbox implementation that trusts client-sent redirect params, accepts client-sent line-item prices, and writes `{ payment: true }` instead of `{ "payment.status": true }`. Replace with server-side Stripe Checkout Session verification / signed webhook before accepting real payments.
- **Unimplemented optional services:** Newsletter signup, contact form backend, password reset, product edit/update endpoint, server-side pagination, and admin user management are not yet built (UI states these honestly where surfaced).
- **Dependency advisories:** Run periodic `npm audit` reviews; `bcrypt@6.0.0` (breaking upgrade) and minor security patches across `frontend/`, `admin/`, and `backend/` should be tested and upgraded on a dedicated branch.
- **External monitoring:** Optionally point `VITE_ERROR_REPORTING_URL` to your error collector (or Sentry/Datadog) and configure an uptime monitor against `GET /api/v1/health`.
- **Canonical domain:** Update `https://runwayera.vercel.app` in `frontend/index.html`, `frontend/public/robots.txt`, `frontend/public/sitemap.xml`, `frontend/src/hooks/useDocumentMeta.js`, and `frontend/src/pages/Home.jsx` if deploying to a custom domain.
