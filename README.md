# Mwajo Electronics — Full-Stack E-Commerce

A full-featured electronics e-commerce website for **Mwajo Electronics** — selling home and kitchen appliances in Kenya. Built with React (frontend) and Node/Express (backend).

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, React Router v6, Vite |
| Backend | Node.js, Express 4, ES Modules |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Storage | In-memory (easily swappable to MongoDB/PostgreSQL) |
| Styling | Pure CSS with CSS variables — no UI framework |

---

## Project Structure

```
mwajo-electronics/
├── backend/
│   ├── data/
│   │   └── products.js        ← 25+ product catalogue
│   ├── middleware/
│   │   └── auth.js            ← JWT middleware
│   ├── models/
│   │   └── users.js           ← Users, orders, wishlist store
│   ├── routes/
│   │   ├── products.js        ← Products API
│   │   └── auth.js            ← Auth + orders + wishlist API
│   └── server.js              ← Express server (port 3001)
└── frontend/
    ├── public/
    └── src/
        ├── components/
        │   ├── layout/
        │   │   ├── Header.jsx  ← Sticky header with mega-nav
        │   │   └── Footer.jsx
        │   └── ui/
        │       └── ProductCard.jsx
        ├── context/
        │   └── AppContext.jsx  ← Cart, auth, wishlist, toasts
        ├── pages/
        │   ├── HomePage.jsx       ← Hero, categories, featured, deals
        │   ├── ProductsPage.jsx   ← Listing with filters, search, sort
        │   ├── ProductDetailPage.jsx
        │   ├── CartPage.jsx
        │   ├── CheckoutPage.jsx   ← 3-step: address → payment → review
        │   └── AuthPages.jsx      ← Login, Register, Orders, Wishlist, Profile
        ├── utils/
        │   └── api.js             ← Centralized API fetch layer
        ├── App.jsx
        ├── main.jsx
        └── index.css              ← Brand design system (CSS vars)
```

---

## Running Locally

### 1. Start the Backend

```bash
cd backend
npm install
node server.js
# → API running at http://localhost:3001
```

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
# → App running at http://localhost:5173
```

The Vite dev server proxies `/api` requests to the Express server automatically.

---

## API Endpoints

### Products
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/products` | List products (filter: category, search, sale, featured, minPrice, maxPrice, sort, page) |
| GET | `/api/products/featured` | Get featured products |
| GET | `/api/products/sale` | Get sale products |
| GET | `/api/products/:id` | Get single product + related |
| GET | `/api/products/categories/all` | Get all categories |

### Auth & User
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | ✗ | Create account |
| POST | `/api/auth/login` | ✗ | Sign in → JWT |
| GET | `/api/auth/me` | ✓ | Get current user |
| PUT | `/api/auth/profile` | ✓ | Update profile |
| POST | `/api/auth/orders` | ✓ | Place order |
| GET | `/api/auth/orders` | ✓ | Get user orders |
| POST | `/api/auth/wishlist/:id` | ✓ | Toggle wishlist item |
| GET | `/api/auth/wishlist` | ✓ | Get wishlist products |

---

## Features

- **Homepage** — Auto-sliding hero banner, category grid, featured products, deal strip, trust bar, "Why Mwajo" section
- **Products Page** — Sidebar filters (category, price range, sale/featured), sort options, pagination, active filter pills
- **Product Detail** — Image, specs table, description tab, related products, quantity selector, wishlist, breadcrumb
- **Cart** — Persistent (localStorage), quantity controls, free delivery threshold
- **Checkout** — 3-step flow (address → payment method → review), M-Pesa / card / cash options
- **Authentication** — Register, login, JWT token, protected routes
- **Wishlist** — Toggle from any product card, persisted per user on backend
- **Orders** — History with order status, estimated delivery
- **Profile** — Update name, phone, default address

---

## Brand Design

- **Primary colour:** Deep Navy `#0A1628`
- **Accent:** Electric Orange `#FF6B2B`
- **Gold:** `#F4A621`
- **Display font:** Syne (headings)
- **Body font:** Inter
- **Theme:** Modern, trustworthy, Kenya-first — distinct from Ramtons' red/white palette

---

## Production Deployment

For production:
1. Replace in-memory stores with MongoDB or PostgreSQL
2. Set `JWT_SECRET` env variable
3. Build frontend: `cd frontend && npm run build`
4. Serve `frontend/dist` as static files from Express, or deploy to Vercel/Netlify
5. Set `VITE_API_BASE` in `.env` to point to your production API URL
