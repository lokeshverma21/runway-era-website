# Runway Era — Project Architecture Report

> **Scope & Status:** Read-only inspection across `frontend/`, `backend/`, and `admin/`. No code files were modified in this phase. All findings, versions, and line references reflect the codebase as inspected on 2026-12-25.

---

## 1. High-Level Architecture Overview

Runway Era is a 3-app MERN e-commerce monorepo (independent `package.json` per folder, no workspace manager):

```mermaid
flowchart LR
    subgraph Client["Client Apps (Vite + Vercel SPA)"]
        FE["frontend/ (React 18.3.1)<br/>Customer Storefront"]
        AD["admin/ (React 19.0.0)<br/>Admin Dashboard"]
    end

    subgraph API["backend/ (Express 4.21.2 + Vercel Node)"]
        APP["src/app.js<br/>/api/v1/*"]
        USERS["/users"]
        PROD["/products"]
        CART["/cart"]
        ORD["/orders"]
        DASH["/dashboard"]
    end

    subgraph Services["External Services & Storage"]
        DB[("MongoDB (Mongoose 8.10)<br/>DB: storedb")]
        CLD["Cloudinary<br/>Product Images"]
        STR["Stripe Checkout<br/>(stripe ^17.6.0)"]
    end

    FE -->|"Axios + Bearer JWT"| APP
    AD -->|"Axios + raw token header"| APP
    APP --> USERS & PROD & CART & ORD & DASH
    USERS & PROD & CART & ORD & DASH --> DB
    PROD --> CLD
    ORD --> STR
    STR -.->|"Redirect to /verify?success=...&orderId=..."| FE
```

### Stack Summary by App

| Concern | `frontend/` | `admin/` | `backend/` |
| --- | --- | --- | --- |
| **Framework / Runtime** | React `^18.3.1` + Vite `^6.0.5` | React `^19.0.0` + Vite `^6.1.0` | Node.js (ESM) + Express `^4.21.2` |
| **State Management** | Redux Toolkit `^2.5.0` + `react-redux` `^9.2.0` | Local `useState` + `Outlet` context (`{ token }`) | Stateless REST (MongoDB + JWT) |
| **Routing** | `react-router-dom` `^7.1.3` (`createBrowserRouter`) | `react-router-dom` `^7.1.5` (`createBrowserRouter`) | Express Router (`/api/v1/*`) |
| **CSS Approach** | Tailwind CSS `^4.0.0` (`@tailwindcss/vite`) + legacy v2/v3 leftovers | Tailwind CSS `^4.0.6` (`@tailwindcss/vite`) | N/A |
| **HTTP Client** | `axios` `^1.7.9` (inline calls, no shared instance) | `axios` `^1.7.9` (inline calls, no shared instance) | N/A |
| **Icons / Media** | PNG assets + personal Font Awesome kit script | `lucide-react` `^0.545.0` + PNG/SVG assets | `multer` + `cloudinary` `^2.5.1` |
| **Charts / Extras** | `react-toastify` `^11.0.3` | `recharts` `^3.2.1` (used), `apexcharts` `^5.3.5` + `react-apexcharts` `^1.7.0` (unused) | `stripe`, `bcrypt`, `jsonwebtoken`, `validator`, unused `razorpay`/`nodemailer`/`axios`/`mongoose-aggregate-paginate-v2` |
| **Language** | JavaScript / JSX (`jsconfig.json`) | JavaScript / JSX (no `jsconfig.json`) | JavaScript (ESM, `"type": "module"`) |
| **Dev Port** | `5173` ([vite.config.js](file:///e:/WebDevelopment/Projects/fashion-store/frontend/vite.config.js#L10-L12)) | `5173` ([vite.config.js](file:///e:/WebDevelopment/Projects/fashion-store/admin/vite.config.js#L10-L12)) *(collision)* | `process.env.PORT \|\| 1000` |
| **Hosting Config** | Vercel SPA rewrite ([vercel.json](file:///e:/WebDevelopment/Projects/fashion-store/frontend/vercel.json)) | Vercel SPA rewrite ([vercel.json](file:///e:/WebDevelopment/Projects/fashion-store/admin/vercel.json)) | Vercel Node build ([vercel.json](file:///e:/WebDevelopment/Projects/fashion-store/backend/vercel.json)) |

---

## 2. Frontend Structure, Routing & Component Inventory

### Routing ([frontend/src/main.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/main.jsx#L13-L30))

All routes render inside `<App />` (`<Outlet />` wrapped in `px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]` with persistent `Navbar`, `SearchBar`, `Footer`, `ScrollToTop`, and `ToastContainer`):

| Route | Component | Exported via `pages/paths.js`? | Notes |
| --- | --- | --- | --- |
| `/` | `Home` | Yes | Renders `Hero`, `LatestCollection`, `BestSeller`, `OurPolicy`, `NewsLetterBox` |
| `/collection` | `Collection` | Yes | Filter sidebar + sort dropdown + 4-col grid |
| `/product/:productId` | `Product` | Yes | Image gallery, size picker, add to cart, static tabs, related products |
| `/cart` | `Cart` | Yes | Quantity input, remove item, `CartTotal`, checkout button |
| `/place-order` | `PlaceOrder` | Yes | Delivery form, payment selector (COD/Stripe/Razorpay), `CartTotal` |
| `/orders` | `Orders` | Yes | User order history + manual refresh ("Track Order") |
| `/verify` | `Verify` | No (direct import) | Stripe return redirect handler |
| `/Login` | `Login` | Yes | Capitalized route (links use `/login`, works in RR7 case-insensitive matching) |
| `/About` | `About` | Yes | Capitalized route; static content + `NewsLetterBox` |
| `/Contact` | `Contact` | Yes | Capitalized route; static content + external developer link |
| `/privacy-policy` | `PrivacyPolicy` | No (direct import) | Static legal text |
| `/terms` | `Terms` | No (direct import) | Static legal text |

### Redux Store ([frontend/src/store/store.js](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/store/store.js))

| Slice | File | State Shape | Thunks / Actions |
| --- | --- | --- | --- |
| `products` | [collectionSlice.js](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/features/collections/collectionSlice.js) | `{ products, loading, error }` | `fetchProducts`, `fetchProductById`, `setProducts`, `addProduct`, `clearProducts` |
| `cart` | [cartSlice.js](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/features/cart/cartSlice.js) | `{ cartItems, totalQuantity, totalPrice, loading, error }` | `addToCartAsync`, `updateCartAsync`, `fetchCartAsync`, `removeFromCartAsync`, `removeFromCart`, `clearCart` |
| `auth` | [authSlice.js](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/features/auth/authSlice.js) | `{ token }` (synced with `localStorage`) | `setToken`, `clearToken` |
| `search` | [searchSlice.js](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/features/collections/searchSlice.js) | `{ showSearch, searchQuery }` | `toggleSearch`, `setSearchQuery` |
| `currency` | [currencySlice.js](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/features/currency/currencySlice.js) | `{ currency: '$' }` | `setCurrency` (never dispatched in UI) |

### Reusable Components & Existing Design Tokens

#### Frontend Components (`frontend/src/components/`)

| Component | Purpose | Reusability Assessment |
| --- | --- | --- |
| `ProductCard.jsx` | Product tile linking to `/product/:id` with hover lift/zoom | **Reusable** (well-scoped, lacks `loading="lazy"`, aspect-ratio consistency, and badges/quick-actions) |
| `Title.jsx` | Two-tone uppercase heading with trailing divider line (`text1`, `text2`) | **Reusable** (used across ~7 pages/sections) |
| `CartTotal.jsx` | Subtotal / hardcoded `$10.00` shipping / Total summary | **Reusable** (needs configurable shipping constant & decimal formatting) |
| `Loader.jsx` | Tailwind CSS spinner (`role="status"`) | **Reusable** (duplicated verbatim in `admin/src/components/Loader.jsx` and reimplemented inline in 2 admin pages) |
| `LoadingSkeleton.jsx` | Single pulsing card skeleton (`w-40`) | **Needs refactor** (fixed width; caller only renders 1 skeleton in a 5-col grid) |
| `ScrollToTop.jsx` | Scrolls window to top on route change | **Reusable** |
| `Navbar.jsx`, `Footer.jsx`, `SearchBar.jsx` | App shell chrome | App-specific (tightly coupled to Redux/assets) |
| `Hero.jsx`, `LatestCollection.jsx`, `BestSeller.jsx`, `RelatedProduct.jsx`, `OurPolicy.jsx`, `NewsLetterBox.jsx` | Feature/landing sections | Section-specific |
| `Test.jsx` | Fully commented-out mock data component | **Dead code** (delete) |

#### Admin Components (`admin/src/components/`)

- `Login.jsx`, `Navbar.jsx`, `Sidebar.jsx`, `Dashboard.jsx`, `Loader.jsx`, `Footer.jsx` (unused stub: `<div>Footer</div>`).
- Inline duplicated components: `Loader` and `ConfirmationModal` inside [admin/src/pages/ListProduct.jsx](file:///e:/WebDevelopment/Projects/fashion-store/admin/src/pages/ListProduct.jsx#L350-L410), and another `Loader` inside [admin/src/pages/Orders.jsx](file:///e:/WebDevelopment/Projects/fashion-store/admin/src/pages/Orders.jsx#L334-L339).

#### Existing Design Tokens

There is **no formal design token system** (no CSS custom properties, no `@theme` block in Tailwind v4, no shared button/input primitives):

| Token Type | Current State | Location |
| --- | --- | --- |
| **Typography** | Google Fonts `Outfit` (100–900) forced via unlayered `* { font-family: 'Outfit', sans-serif; }` + `Prata` via `.prata-regular` class | [frontend/src/index.css](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/index.css#L1-L18) |
| **Tailwind Config** | `frontend/tailwind.config.js` defines `fontFamily.outfit`, **ignored by Tailwind v4** without `@config` | [tailwind.config.js](file:///e:/WebDevelopment/Projects/fashion-store/frontend/tailwind.config.js) |
| **Frontend Palette** | Ad-hoc monochrome (`bg-white`, `bg-black`, `gray-50`..`gray-900`, `slate-50`/`200`), stray accents (`orange-500` active size border, `green-400`/`500` dots, `blue-500` links) | Inline across JSX |
| **Admin Palette** | Mixed: `bg-gray-100` shell, purple active sidebar `#6B21A8` ([admin/src/index.css](file:///e:/WebDevelopment/Projects/fashion-store/admin/src/index.css#L3-L7)), pink active size pills `bg-pink-100` ([AddProduct.jsx](file:///e:/WebDevelopment/Projects/fashion-store/admin/src/pages/AddProduct.jsx#L139-L157)), black/white monochrome Dashboard with pastel status badges | Inline across JSX |
| **Spacing / Radius / Shadows** | Inconsistent (sharp corners in Hero/About/PlaceOrder vs `rounded` in ProductCard vs `rounded-xl` in Admin Dashboard) | Inline across JSX |
| **Dark Mode** | None (light-only, no `@custom-variant dark` or `.dark` vars) | Absent |

---

## 3. Core Domain Flows & Backend API Reference

### Backend API Endpoints (`/api/v1`)

| Prefix | Method & Path | Auth Middleware | Controller |
| --- | --- | --- | --- |
| `/users` | `POST /register` | None | `registerUser` |
| `/users` | `POST /login` | None | `loginUser` |
| `/users` | `POST /admin` | None | `adminLogin` |
| `/products` | `GET /list` | None | `listProduct` |
| `/products` | `POST /single` | None | `singleProduct` |
| `/products` | `POST /add` | `adminAuth` + `upload.fields(image1..4)` | `addProduct` |
| `/products` | `POST /remove` | `adminAuth` | `removeProduct` |
| `/cart` | `GET /get` | `verifyJWT` (`Bearer`) | `getUserCart` |
| `/cart` | `POST /add` | `verifyJWT` (`Bearer`) | `addToCart` |
| `/cart` | `POST /update` | `verifyJWT` (`Bearer`) | `updateCart` |
| `/cart` | `POST /remove` | `verifyJWT` (`Bearer`) | `removeFromCart` |
| `/orders` | `POST /place-order` | `verifyJWT` (`Bearer`) | `placeOrder` (COD) |
| `/orders` | `POST /place-order-stripe` | `verifyJWT` (`Bearer`) | `placeOrderStripe` |
| `/orders` | `POST /place-order-razorpay` | `verifyJWT` (`Bearer`) | `placeOrderRazorpay` *(empty stub — hangs)* |
| `/orders` | `POST /verifyStripe` | `verifyJWT` (`Bearer`) | `verifyStripe` |
| `/orders` | `GET /userorder` | `verifyJWT` (`Bearer`) | `userOrder` |
| `/orders` | `GET /list` | `adminAuth` (`token` header) | `allOrders` |
| `/orders` | `POST /status` | `adminAuth` (`token` header) | `updateStatus` |
| `/dashboard` | `GET /` | `adminAuth` (`token` header) | `dashboard` |

### How Each Feature Currently Works

1. **Products**
   - Admin uploads up to 4 images (`image1`–`image4`) via `multipart/form-data` → `multer` writes to hardcoded `/tmp/uploads` → `uploadOnCloudinary` uploads and deletes temp file → MongoDB `Product` stores `image: Array` of URLs, `sizes: Array` (parsed from JSON string), `price: Number`, `category`, `subCategory`, `bestseller: Boolean`.
   - Storefront fetches the entire catalog once in `App.jsx` via `GET /api/v1/products/list` and reverses it client-side for "newest first". Direct visits to `/product/:productId` fall back to `POST /api/v1/products/single`.
   - **No edit/update endpoint** exists, and deleting a product does not delete its Cloudinary images or clean up referencing carts/orders.

2. **Collections & Filters**
   - Entirely client-side inside [Collection.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/pages/Collection.jsx).
   - Filters: hardcoded categories (`Men`, `Women`, `Kids`), hardcoded subcategories (`Topwear`, `Bottomwear`, `Winterwear`), case-insensitive `name` match from Redux `searchSlice` (only when `showSearch === true`), and price sort (`low-high`, `high-low`, `relavent` [sic]).
   - `LatestCollection` takes `products.slice(0, 10)`; `BestSeller` filters `item.bestseller` and takes `slice(0, 5)`.

3. **Cart**
   - Persisted in MongoDB `Cart` collection (`{ userId, items: [{ productId, size, quantity }] }`).
   - Requires authentication (`verifyJWT`). Guest users cannot add to cart.
   - `App.jsx` **does not** dispatch `fetchCartAsync()` on boot, so reloading resets the navbar badge to `0` until `/cart` is opened.
   - Backend inconsistency: only `getUserCart` calls `.populate("items.productId")`. `addToCart`, `updateCart`, and `removeFromCart` return **unpopulated** ObjectId strings, yet `cartSlice.js` blindly replaces `state.cartItems` and calculates `totalPrice` from `item.productId?.price` — dropping `totalPrice` to `0` and breaking item metadata until refetch.

4. **Orders**
   - Stored in MongoDB `Order` (`{ userId, items, amount, address, status, paymentMethod, payment: { status, transactionId } }`).
   - Status enum: `["Order Placed", "Shipped", "Delivered", "Cancelled"]`.
   - Neither `userOrder` nor `allOrders` populates `items.productId`. Both storefront `Orders.jsx` and admin `Orders.jsx` manually join against their separate `/products/list` state. Storefront `Orders.jsx` displays `item.name`, which is `undefined`!
   - Admin updates status via `POST /api/v1/orders/status` without server-side transition validation.

5. **Authentication**
   - **Customer auth:** `POST /users/register` hashes password with `bcrypt` (10 rounds) in a Mongoose pre-save hook; `POST /users/login` verifies password. Both return a JWT signed with `jwt.sign({ id }, JWT_SECRET)` with **no expiry**. Stored in `localStorage` as `"token"` and sent as `Authorization: Bearer <token>`. `verifyJWT` attaches `req.body.userId = decoded.id` (even on `GET` requests).
   - **Admin auth:** Separate env-based login (`ADMIN_EMAIL` / `ADMIN_PASSWORD`). Signs the literal concatenation `email + password` as the JWT payload (exposing the admin password in base64!). Sent via a custom `token` header (not `Authorization: Bearer`) and stored in `localStorage` under the same `"token"` key.

6. **Stripe Payment Flow**

```mermaid
sequenceDiagram
    actor User
    participant FE as frontend/PlaceOrder & Verify
    participant BE as backend/order.controller.js
    participant DB as MongoDB
    participant Stripe as Stripe Checkout

    User->>FE: Submit order (method: "stripe")
    FE->>BE: POST /orders/place-order-stripe (items, amount, address)
    BE->>DB: Save Order (payment.status = false, trusts client amount & prices!)
    BE->>Stripe: checkout.sessions.create (line_items from client, delivery = $10)
    Stripe-->>BE: session.url
    BE-->>FE: { session_url }
    FE->>Stripe: window.location.replace(session_url)
    Stripe-->>FE: Redirect to {origin}/verify?success=true|false&orderId=...
    FE->>BE: POST /orders/verifyStripe { success, orderId }
    Note over BE: No Stripe API / webhook verification!<br/>Updates { payment: true } (breaks subdoc schema!)
    alt success === "true"
        BE->>DB: Order.findByIdAndUpdate(orderId, { payment: true })
        BE->>DB: Cart.items = []
        BE-->>FE: 200 OK
        FE->>FE: clearCart() & navigate("/orders")
    else else
        BE->>DB: Order.findByIdAndDelete(orderId)
        BE-->>FE: 503 Service Unavailable
        FE->>FE: navigate("/cart")
    end
```

---

## 4. Current Functionality Checklist

### Storefront (`frontend/`)
- [x] Home page with Women/Men toggle hero (external Unsplash images, static "SS25" copy)
- [x] Latest Collections (first 10 products) & Best Sellers (up to 5 products)
- [x] Collection browsing with category/subcategory checkboxes, search bar, and price sorting *(has empty-state infinite spinner & filter/sort sync bugs)*
- [x] Product detail page with thumbnail switcher, size selector, and add to cart *(has mount crash bug on `fetchProducctData`)*
- [x] Related products section *(doesn't exclude current product or update when `productId` changes)*
- [x] Authenticated cart with quantity update & removal *(broken unpopulated response handling + excessive refetch loop)*
- [x] User registration & login with JWT persistence *(no token expiry, no password reset, no profile page)*
- [x] Cash on Delivery (COD) checkout
- [x] Stripe Checkout redirect flow *(insecure client-trusted verification + `payment` schema bug)*
- [x] Order history page *(missing product names because `items.productId` is unpopulated)*
- [x] Static About, Contact, Privacy Policy, and Terms pages
- [ ] Guest cart / cart merge on login
- [ ] Razorpay integration (UI shown, backend stub hangs)
- [ ] Real product reviews & ratings (currently hardcoded 4★ / 121 reviews + Lorem Ipsum)
- [ ] Newsletter backend persistence (currently fake success toast)
- [ ] User profile management & forgot password flow
- [ ] Cart badge hydrated on page reload
- [ ] Working mobile nav between `sm` (640px) and `md` (768px) + auth links in drawer

### Admin Panel (`admin/`)
- [x] Admin login & logout
- [x] Analytics dashboard with KPI cards, sales line chart, category pie chart, top products, and recent orders *(several metrics hardcoded/randomized — see audit)*
- [x] Add product with up to 4 images, category, subcategory, sizes, bestseller toggle *(missing validation & reset bugs)*
- [x] List products & delete with confirmation modal
- [x] List orders & update delivery status
- [ ] Edit / update existing products
- [ ] Search, filter, and pagination on products & orders
- [ ] Manage Users and Roles *(claimed in root [README.md](file:///e:/WebDevelopment/Projects/fashion-store/README.md#L27), not implemented)*
- [ ] Functional "View all" button on Dashboard Recent Orders

### Backend (`backend/`)
- [x] MongoDB connection & Mongoose schemas (`User`, `Product`, `Cart`, `Order`)
- [x] Express REST API with CORS allowlist, cookie-parser, global error handler
- [x] Cloudinary multi-image upload pipeline via Multer
- [x] Dashboard aggregation pipeline
- [ ] Stripe webhook / server-side session verification
- [ ] Server-side order price & total calculation
- [ ] Pagination, validation schema (Zod/Joi), rate limiting, Helmet security headers
- [ ] Unit/integration tests & `npm start` script
- [ ] Consistent `ApiResponse` / `ApiError` contract & proper HTTP status codes

---

## 5. Audit: Security, Bugs, Duplication & Technical Debt

### Critical Security Issues

| Severity | Location | Issue |
| --- | --- | --- |
| **Critical** | [order.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/order.controller.js#L112-L128) | **Payment bypass:** `verifyStripe` trusts `req.body.success === "true"` without calling Stripe or verifying a webhook signature. Any authenticated user can mark any order paid. |
| **Critical** | [order.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/order.controller.js#L46-L99) | **Price/amount manipulation:** `placeOrder` and `placeOrderStripe` trust client-supplied `amount` and `item.productId.price` instead of querying authoritative `Product` prices from MongoDB. |
| **Critical** | [user.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/user.controller.js#L82-L90) & [adminAuth.middleware.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/middlewares/adminAuth.middleware.js#L15) | **Admin password inside JWT:** Signs literal `email + password` as the JWT payload. Base64-decoding the token reveals `ADMIN_PASSWORD` in plaintext. |
| **High** | [user.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/user.controller.js#L42-L67) | **Mass assignment:** `registerUser` accepts `role` directly from `req.body`, allowing arbitrary signup as `role: "admin"`. |
| **High** | [user.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/user.controller.js#L9-L11) | **Non-expiring JWTs:** Tokens signed with no `expiresIn`. |
| **High** | [order.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/order.controller.js#L115) | **Missing authorization check:** `verifyStripe` does not verify `order.userId === userId` before marking paid or deleting an order. |
| **Medium** | [backend/src/app.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/app.js) | Missing `helmet`, `express-rate-limit`, structured request validation, and healthcheck endpoint. |

### Functional Bugs

| Area | Location | Bug |
| --- | --- | --- |
| **Stripe / Schema** | [order.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/order.controller.js#L115) | Updates `{ payment: true }`, overwriting `{ status: Boolean, transactionId: String }`. Admin Orders reads `order.payment.status` (`true.status === undefined`), so **Stripe-paid orders display as "Pending"**! |
| **Stripe** | [order.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/order.controller.js#L97) | `customer_email: address?.email \|\| ""` — empty string can cause Stripe session creation failure; should omit/`undefined` if empty. |
| **Stripe** | [order.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/order.controller.js#L53-L64) | Order created before payment completes; closing browser tab leaves orphaned unpaid orders. |
| **Backend Stub** | [order.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/order.controller.js#L132-L134) | `placeOrderRazorpay` is empty and never responds (request hangs until timeout). |
| **Cart** | [cart.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/cart.controller.js#L12-L119) + [cartSlice.js](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/features/cart/cartSlice.js#L119-L185) | `add`/`update`/`remove` return unpopulated `productId` strings; `cartSlice` expects populated objects, breaking price & card rendering. `getUserCart` also returns `404` for new users without a cart doc. |
| **Cart** | [Cart.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/pages/Cart.jsx#L43-L45) | `useEffect` depends on `[dispatch, currency, totalPrice, totalQuantity]` (unnecessary refetch loop on every quantity change) and `quantities` state isn't synced when `cartItems` loads. |
| **Product** | [Product.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/pages/Product.jsx#L28-L45) | Dead `fetchProducctData()` runs on mount, throws when `product` is undefined, and calls undefined `setProduct`. Line 74: `"Please login" \|\| response.payload` swallows real error messages. |
| **Collection** | [Collection.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/pages/Collection.jsx#L46-L144) | Infinite `<Loader />` on zero filter matches; `key={item.id}` instead of `item._id`; filter changes don't reapply sort; switching back to `relavent` keeps previous sort order. |
| **PlaceOrder** | [PlaceOrder.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/pages/PlaceOrder.jsx#L81) | `else` branch references undeclared `error.response.data.message` (`ReferenceError`). |
| **Orders (FE)** | [Orders.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/pages/Orders.jsx#L58-L78) | Renders `item.name` (undefined since unpopulated), invalid `<p><Loader/></p>` DOM nesting, green dot hardcoded for `"Cancelled"`. |
| **AddProduct** | [AddProduct.jsx](file:///e:/WebDevelopment/Projects/fashion-store/admin/src/pages/AddProduct.jsx#L61-L130) | `else` branch references undeclared `error`; doesn't reset `sizes`/`bestseller`/selects; leaks `URL.createObjectURL` blobs. |
| **Dashboard** | [dashboard.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/dashboard.controller.js#L21-L120) & [Dashboard.jsx](file:///e:/WebDevelopment/Projects/fashion-store/admin/src/components/Dashboard.jsx#L101-L210) | Bogus `topProducts` revenue formula, `Math.random()` trend, hardcoded `+12.5%` KPI changes, fake monthly order counts (`sales / 50`), `$month` merges all years, `totalRevenue` counts unpaid/cancelled orders, `getStatusColor` misses `"Order Placed"` & `"Cancelled"`. |
| **Navbar** | [Navbar.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/components/Navbar.jsx#L59-L119) | Breakpoint gap (`md:flex` vs `sm:hidden` hides both nav and hamburger at 640–767px); mobile menu uses `absolute` with no `z-index`. |
| **RelatedProduct** | [RelatedProduct.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/components/RelatedProduct.jsx#L11-L21) | Effect missing `category`/`subCategory` deps and doesn't exclude current product. |
| **Products API** | [product.controller.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/controllers/product.controller.js#L25-L56) | Crashes if `uploadOnCloudinary` returns `null` or `JSON.parse(sizes)` throws; returns HTTP `501` on errors; `if (!imagesUrl)` is always false. |
| **Error Handling** | [Verify.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/pages/Verify.jsx#L40) & [Login.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/pages/Login.jsx#L40) & [admin/Login.jsx](file:///e:/WebDevelopment/Projects/fashion-store/admin/src/components/Login.jsx#L28) | Unchecked `error.response.data.message` crashes on network/CORS errors. |
| **Multer / Cloudinary** | [multer.middleware.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/middlewares/multer.middleware.js#L6) & [cloudinary.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/utils/cloudinary.js#L20) | Hardcoded `/tmp/uploads` (non-portable on Windows local dev; use `os.tmpdir()`); `fs.unlinkSync` in catch throws if file doesn't exist. |
| **ApiResponse** | [ApiResponse.js](file:///e:/WebDevelopment/Projects/fashion-store/backend/src/utils/ApiResponse.js#L3) | Lowercase `statuscode` vs `ApiError`'s camelCase `statusCode`; `dashboard.controller.js` bypasses `ApiResponse` completely. |
| **SearchBar** | [SearchBar.jsx](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/components/SearchBar.jsx#L39) | Uncontrolled input (missing `value={searchQuery}`). |
| **Orders (Admin)** | [Orders.jsx](file:///e:/WebDevelopment/Projects/fashion-store/admin/src/pages/Orders.jsx#L365-L416) | `fetchOrders` clears `loading` before `fetchProductList` resolves; `Total Items` displays line-item count, not unit sum. |

### Outdated, Duplicated & Poorly Structured Code

- **Massive commented-out blocks:** ~370 lines in `admin/src/pages/ListProduct.jsx`, ~330 lines in `admin/src/pages/Orders.jsx`, old `Hero` in `Hero.jsx`, old `ProductCard` in `ProductCard.jsx`, unused `Test.jsx`, commented JWT methods in `user.model.js`, commented code in `auth.middleware.js`, `SearchBar.jsx`, `Dashboard.jsx`.
- **Unused dependencies:**
  - `frontend`: `@tailwindcss/postcss7-compat` (v2 compat!), `autoprefixer`, `postcss` (unneeded with `@tailwindcss/vite` v4).
  - `admin`: `apexcharts`, `react-apexcharts` (redundant alongside `recharts`).
  - `backend`: `razorpay`, `nodemailer`, `axios`, `mongoose-aggregate-paginate-v2`.
- **Duplicated logic / files:**
  - `Loader` implemented 4 times (frontend component, admin component, inline in `ListProduct.jsx`, inline in `Orders.jsx`).
  - Shipping fee (`10`) hardcoded in 3 places (`CartTotal.jsx`, `PlaceOrder.jsx`, `order.controller.js`).
  - `currency` (`'$'`) hardcoded separately in `currencySlice.js`, `admin/App.jsx`, and backend `dashboard.controller.js`.
  - No shared Axios instance with auth interceptor / baseURL / 401 handler (repeated across 6+ files).
  - Duplicated brand logo assets across `frontend/src/assets`, `frontend/public`, `admin/src/assets`, `admin/public`.
- **Config & hygiene issues:**
  - `admin/eslint.config.js` declares `react: { version: '18.3' }` on a React 19 app.
  - `backend/package.json` has no `"start"` script.
  - Both `frontend` and `admin` bind Vite dev port `5173`.
  - Unused imports (`Route` in `user.routes.js`, `verifyJWT` in `dashboard.routes.js`, `express` in `order.routes.js`, `useState` in `searchSlice.js`, `uploadOnCloudinary`/`Product`/`User`/`mongoose` in `cart.controller.js`, `assets` in `admin/Sidebar.jsx`, etc.).
  - Empty `backend/api/` directory.
  - Console logs of sensitive tokens/responses (`admin/Login.jsx`, `admin/Orders.jsx`, `backend/app.js`).
  - Typos in UI/code: `"relavent"`, `"Get i touch"`, `"Ranway Era"`, `"Runawayera"`, `"All Right Reserved."`, `"feilds"`, `"successfull"`, `"Copyright 2025@"`, `"SS25"`.
  - Inconsistent `auth` middleware pattern (`req.body.userId` mutation vs `req.user`, `Authorization: Bearer` vs raw `token` header).

---

## 6. Aceternity UI Compatibility Analysis

> [!IMPORTANT]
> Installing or copy-pasting Aceternity UI components directly into `frontend/` today **will break styling, animations, and imports** unless the prerequisites below are addressed first.

| Compatibility Area | Current Repo State | Conflict / Risk | Required Preparation |
| --- | --- | --- | --- |
| **Tailwind CSS v4 vs v3** | `frontend` uses Tailwind `^4.0.0` (`@tailwindcss/vite`) **plus** legacy `@tailwindcss/postcss7-compat: ^2.2.17`, `postcss`, `autoprefixer`, and an ignored `tailwind.config.js`. | Legacy Aceternity snippets rely on v3 `tailwind.config.js` plugins (`flattenColorPalette`, `addVariablesForColors`), custom keyframes, `bg-opacity-*` (already broken in `admin/ListProduct.jsx`), and `tailwindcss-animate`. Tailwind v4 ignores `tailwind.config.js` unless loaded via `@config`. | Remove `@tailwindcss/postcss7-compat`, `postcss`, `autoprefixer`; migrate to Tailwind v4 CSS-first `@theme inline` tokens and `tw-animate-css` (or use Aceternity's v4-compatible recipes). |
| **Unlayered Global CSS** | [frontend/src/index.css](file:///e:/WebDevelopment/Projects/fashion-store/frontend/src/index.css#L4-L6) has `* { font-family: 'Outfit', sans-serif; }` outside `@layer base`. | In Tailwind v4, **unlayered CSS beats `@layer utilities`**, overriding any `font-mono`, `font-serif`, or component font classes in Aceternity UI. `::-webkit-scrollbar { display: none; }` also hides scrollbars globally. | Move font default inside `@layer base { body { ... } }` and scope scrollbar hiding to a utility class (`.no-scrollbar`). |
| **Missing Design Tokens & Dark Mode** | No CSS variables (`--background`, `--foreground`, `--primary`, `--border`, etc.) and no `@custom-variant dark`. | Aceternity components rely on semantic shadcn/Tailwind tokens and `dark:*` variants; without them, backgrounds, borders, and contrast break. | Define semantic CSS variables and `@theme inline` mapping in `index.css`; decide whether storefront stays light-only or supports dark mode. |
| **Missing Runtime Dependencies** | `frontend` has none of: `motion` / `framer-motion`, `clsx`, `tailwind-merge`, `lucide-react` / `@tabler/icons-react`. | Nearly all Aceternity components import `motion/react` (or `framer-motion`), `cn()` (`clsx` + `tailwind-merge`), and Lucide/Tabler icons. | Install `motion`, `clsx`, `tailwind-merge`, `lucide-react`, and add `src/lib/utils.js` exporting `cn()`. |
| **TypeScript vs JavaScript** | `frontend` is JS/JSX only (`jsconfig.json`, no `tsconfig.json`). | Aceternity registry / CLI (`shadcn@latest add`) outputs `.tsx`/`.ts` files with TypeScript generics and interfaces. | Either enable TS (`tsconfig.json`, `typescript`, gradually adopt `.tsx`) or manually strip types when porting components. |
| **Path Alias & `components.json`** | `vite.config.js` sets `"@": "/src"` (string path, not `path.resolve(__dirname, "./src")`); no `components.json`. | CLI tools and some bundlers/test runners expect a resolved filesystem path and a `components.json` descriptor. | Switch alias to `path.resolve(__dirname, "./src")` and add `components.json` (with `tsx: false` if staying on JS, or `true` if migrating). |
| **React 18 vs 19 Split** | `frontend` = React `18.3.1`; `admin` = React `19.0.0`. | Sharing Aceternity components across both apps risks peer-dependency friction (`motion` v12 works on both, whereas older `framer-motion`, `react-apexcharts`, and 3D add-ons like `cobe`/`@react-three/fiber` have strict React version constraints). | Keep Aceternity in `frontend` only (or align both apps on one React major version before sharing UI). |
| **Layout Wrapper & Stacking Context** | `App.jsx` wraps `<Outlet />` in `px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]`. `Navbar.jsx` mobile drawer uses `absolute` without `z-index`. | Full-bleed Aceternity sections (Aurora, Spotlight, Lamp, HeroParallax, InfiniteMovingCards) get clipped inside side padding; Aceternity `z-10`–`z-50` layers will cover the mobile menu. | Move horizontal container padding into individual page sections (allowing full-bleed hero/banners) and make Navbar/drawer `fixed` / `sticky` with explicit `z-50`. |
| **Performance / Storefront Fit** | External unoptimized Unsplash hero URLs; no lazy loading on product images. | Heavy WebGL/canvas/blur effects (`Vortex`, `Globe`, `SparklesCore`) stacked with unoptimized imagery will hurt mobile LCP/INP and checkout conversion. | Prefer lightweight motion primitives (card spotlight/hover, bento grid, subtle scroll reveal, animated navbar/tabs) over heavy WebGL canvases, and lazy-load offscreen media. |

---

## 7. Phased Improvement Plan

### Phase 0 — Security & Critical Bug Fixes *(Highest Priority, Backend + Checkout)*
1. **Fix Stripe payment security & schema bug:**
   - Replace client-trusted `verifyStripe` with a real Stripe Checkout Session verification (`stripe.checkout.sessions.retrieve(sessionId)`) and/or a verified Stripe webhook (`express.raw` route registered *before* `express.json()`).
   - Verify `order.userId.equals(req.user._id)` on payment checks.
   - Update `{ "payment.status": true, "payment.transactionId": session.payment_intent }` instead of `{ payment: true }`.
   - Set `customer_email: address?.email || undefined`.
2. **Enforce server-side pricing:** Recompute order line prices and shipping fee strictly from MongoDB `Product` docs on both `placeOrder` and `placeOrderStripe`.
3. **Harden authentication:**
   - Remove `role` from `registerUser` `req.body` destructuring (always default to `"user"`).
   - Add `expiresIn` to JWTs (e.g., `7d`, or access/refresh token pair).
   - Replace `adminLogin` `email + password` JWT payload with `{ sub: "admin", role: "admin" }` (and ideally back admins by `User.role === "admin"`).
   - Standardize `verifyJWT` and `adminAuth` on `Authorization: Bearer <token>` and attach `req.user` instead of mutating `req.body.userId`.
   - Add `helmet`, `express-rate-limit` on auth routes, and request validation (e.g., `zod`).
4. **Fix crash/logic bugs:**
   - `frontend/src/pages/Product.jsx`: remove dead `fetchProducctData()`, fix `"Please login" || response.payload`.
   - `frontend/src/pages/PlaceOrder.jsx` & `admin/src/pages/AddProduct.jsx`: fix undeclared `error` references; reset full form state in `AddProduct`.
   - `backend/src/controllers/cart.controller.js`: populate `items.productId` on **all** cart mutation endpoints and return an empty cart `{ userId, items: [] }` instead of `404` on `getUserCart`.
   - `backend/src/controllers/order.controller.js`: populate `items.productId` on `userOrder` and `allOrders` (or snapshot `name`, `price`, `image` inside order items so historical orders survive product deletion/price edits!).
   - `backend/src/controllers/order.controller.js`: return `501` JSON on `placeOrderRazorpay` or remove route until implemented.
   - `backend/src/utils/cloudinary.js` & `multer.middleware.js`: use `os.tmpdir()` and guard `fs.existsSync` before `fs.unlinkSync`.
   - `backend/src/controllers/dashboard.controller.js`: fix `topProducts` revenue aggregation, remove `Math.random()` trend, filter paid/non-cancelled orders for revenue, group sales by year+month, and return real order counts per month.

### Phase 1 — Cleanup, Config & Developer Experience
1. Delete all commented-out legacy code (`ListProduct.jsx`, `Orders.jsx`, `Hero.jsx`, `ProductCard.jsx`, `Test.jsx`, `user.model.js`, `auth.middleware.js`, `SearchBar.jsx`, `Dashboard.jsx`) and empty `backend/api/`.
2. Remove unused packages across all 3 `package.json` files (`@tailwindcss/postcss7-compat`, `postcss`, `autoprefixer`, `apexcharts`, `react-apexcharts`, `razorpay`, `nodemailer`, `axios`, `mongoose-aggregate-paginate-v2`).
3. Assign distinct Vite dev ports (`frontend`: `5173`, `admin`: `5174`), add `"start": "node src/index.js"` to `backend/package.json`, and fix `admin/eslint.config.js` React version (`19.0`).
4. Standardize `ApiResponse` (`statusCode` camelCase) and use it consistently (including `dashboard.controller.js`); create a shared `src/lib/api.js` Axios instance with baseURL and auth/401 interceptors in both `frontend` and `admin`.
5. Fix storefront UX bugs: hydrate cart on app load in `App.jsx`, fix `Collection.jsx` empty state / `key={item._id}` / filter+sort pipeline, fix `Cart.jsx` refetch loop & quantity sync, fix `Navbar.jsx` `sm`–`md` breakpoint gap & `fixed z-50` drawer, fix `RelatedProduct.jsx` deps & exclusion, fix `SearchBar.jsx` controlled input, fix copy typos & invalid HTML in `Footer.jsx`, `Orders.jsx`, `OurPolicy.jsx`.

### Phase 2 — Design System & Aceternity UI Readiness (`frontend/`)
1. Clean up `frontend/src/index.css`: move base font into `@layer base`, scope scrollbar hiding to `.no-scrollbar`, define semantic CSS variables + Tailwind v4 `@theme inline` tokens (colors, typography, radii, shadows, spacing).
2. Remove legacy `frontend/tailwind.config.js` once tokens live in CSS; install `motion`, `clsx`, `tailwind-merge`, `lucide-react`, and add `src/lib/utils.js` (`cn()`).
3. Update `frontend/vite.config.js` alias to `path.resolve(__dirname, "./src")` and add `components.json` (after deciding JS vs TS).
4. Refactor `App.jsx` shell so pages control their own container width (enabling full-bleed hero/banner sections).
5. Replace duplicated loaders/skeletons with shared UI primitives (`Button`, `Input`, `Badge`, `Skeleton`, `Modal`, `Spinner`), and swap Font Awesome kit + blurry PNG icons for `lucide-react`.
6. Introduce carefully chosen Aceternity UI components (e.g., editorial hero motion, animated tabs/filters on `Collection`, subtle card hover effects, floating/sticky navbar, clean animated checkout/verify states) while protecting mobile performance.

### Phase 3 — Missing Core Features & Architecture Upgrades
1. **Product CRUD & Media Lifecycle:** Add `PUT/PATCH /api/v1/products/:id`, edit product form in admin, Cloudinary image deletion on remove/replace, pagination & server-side filtering on `/products/list` and `/orders/list`.
2. **Order & Admin Completeness:** Add Order detail view, real dashboard period filters and real `%` deltas (period-over-period), and either implement Admin User Management (as advertised in README) or update the README to match reality.
3. **Storefront Enhancements:** Guest cart stored in `localStorage` and merged on login; real product reviews or remove fake ratings/Lorem Ipsum; working newsletter endpoint; user profile & password reset flow; SEO/OpenGraph tags; `loading="lazy"` + Cloudinary transforms (`f_auto,q_auto`) on images.
4. **Testing & CI:** Add Vitest + React Testing Library for critical UI slices (`cartSlice`, `Collection` filtering), Supertest/MongoDB Memory Server tests for auth/cart/order/Stripe webhook flows, and a CI workflow running lint + build + tests across all 3 folders.
5. **Optional:** Align React versions (`frontend` → 19 or keep isolated) and consider migrating `frontend` to TypeScript (`.tsx`) to make Aceternity/shadcn adoption zero-friction.

---

## Key Open Decisions

1. **JS vs TypeScript for `frontend/`:** Stay on JS/JSX (manual type-stripping when adding Aceternity components) or enable TypeScript gradually for new `src/components/ui/*.tsx` components?
2. **Theme Direction:** Keep Runway Era light-mode minimalist monochrome (matching the current fashion editorial look) or introduce dark mode toggle & updated brand accent tokens?
3. **Payment Scope:** Fix Stripe with full webhook verification and remove Razorpay UI for now, or implement Razorpay as well?
4. **Admin Panel React 19:** Keep `frontend` (React 18) and `admin` (React 19) independent, or upgrade `frontend` to React 19 during the redesign phase?
5. **README / Admin Features:** Should Admin User Management be built out, or scoped out of the roadmap?
