# Vino — Wine Shop Management System

A full-stack wine shop management and e-commerce platform built with **React** (frontend) and **Node.js/Express** (backend).

## Features

### Customer-Facing

- **Product Catalog** — Browse wines, beers, and spirits with rich details (origin, tasting notes, food pairings, serving suggestions, ABV, vintage)
- **Search & Filter** — Search by name/brand, filter by category, sort by price or name
- **Shopping Cart** — Add/remove items, quantity controls, persistent across sessions
- **User Authentication** — Sign up, sign in with JWT-based sessions
- **Multi-Step Checkout** — Shipping details → Age verification (21+) → Payment
- **Order History** — View past orders and their status
- **Contact Form** — Send messages directly to the shop
- **Low Stock / Sold Out Indicators** — Real-time stock badges on products

### Admin Dashboard (`/admin`)

- **Dashboard Overview** — Total products, orders, revenue, pending orders, low stock alerts, inventory value
- **Product Management** — Full CRUD: add, edit, delete products, inline stock updates
- **Order Management** — View all orders, update status (pending → confirmed → processing → shipped → delivered → cancelled). Cancellation restores stock automatically
- **Customer Messages** — View, mark as read, delete contact form submissions
- **Low Stock Alerts** — Immediate visibility into products running low

## Tech Stack

| Layer    | Technology                                    |
| -------- | --------------------------------------------- |
| Frontend | React 18, React Router, Vite                  |
| Backend  | Node.js, Express                              |
| Auth     | JWT, bcryptjs                                 |
| Security | Helmet, express-rate-limit, express-validator |
| Storage  | JSON file-based (no DB setup needed)          |
| Styling  | Custom CSS (dark theme with gold accents)     |

## Project Structure

```
vino/
├── client/                   # React frontend
│   ├── public/assets/        # Product images
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── context/          # Auth & Cart contexts
│   │   ├── api.js            # API client
│   │   ├── App.jsx           # Root component
│   │   └── App.css           # All styles
│   ├── package.json
│   └── vite.config.js
├── server/                   # Node.js backend
│   ├── data/                 # JSON data store + seed data
│   ├── middleware/            # JWT auth middleware
│   ├── routes/               # API route handlers
│   ├── package.json
│   └── server.js
├── assets/                   # Original static images
└── package.json              # Root scripts
```

## Getting Started

### Prerequisites

- Node.js v18+ and npm

### Installation

```bash
# 1. Install root dependencies
npm install

# 2. Install server and client dependencies
npm run install:all

# 3. Copy images to client (Windows)
xcopy assets client\public\assets /E /I /Y
# Or (Mac/Linux):  cp -r assets/ client/public/assets/
```

### Running

```bash
npm run dev
```

- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:5173

### Default Admin Account

| Email          | Password  |
| -------------- | --------- |
| admin@vino.com | Admin@123 |

Sign in → click **Admin** in the navbar → access the dashboard.

## API Endpoints

### Auth

- `POST /api/auth/signup` — Create account
- `POST /api/auth/login` — Sign in
- `GET /api/auth/me` — Get current user (auth required)

### Products

- `GET /api/products` — List/search/filter products
- `GET /api/products/:id` — Single product
- `POST /api/products` — Create (admin)
- `PUT /api/products/:id` — Update (admin)
- `DELETE /api/products/:id` — Delete (admin)
- `PATCH /api/products/:id/stock` — Update stock (admin)

### Orders

- `POST /api/orders` — Place order (auth)
- `GET /api/orders` — List orders (auth)
- `PATCH /api/orders/:id/status` — Update status (admin)

### Contact

- `POST /api/contact` — Send message
- `GET /api/contact` — List messages (admin)

## Product Images

Product images are sourced from **[Unsplash](https://unsplash.com)** (free, high-quality stock photos). Each product has a unique image URL.

### Image Resources for Production

When deploying for a real wine shop, replace the Unsplash URLs with your own product photos. Here are useful resources:

| Resource                             | Type               | Notes                                                             |
| ------------------------------------ | ------------------ | ----------------------------------------------------------------- |
| [Unsplash](https://unsplash.com)     | Free stock photos  | Great for placeholders, search "wine", "whiskey", "beer", etc.    |
| [Pexels](https://pexels.com)         | Free stock photos  | Similar to Unsplash, excellent drink category                     |
| [Vivino API](https://www.vivino.com) | Wine data + images | Community-driven wine database with labels and ratings            |
| [Wine.com](https://www.wine.com)     | Retail reference   | Use for reference on real pricing, descriptions, and bottle shots |
| [Untappd](https://untappd.com)       | Beer data + images | Community beer database with label photos                         |
| [BottleBird](https://bottlebird.com) | Price comparison   | Real-time wine & spirit pricing across retailers                  |

### Tips for Real Product Images

1. **Photograph your own inventory** — Take consistent photos of your actual bottles (white background, same angle/lighting)
2. **Contact distributors** — Most distributors provide digital assets (bottle shots, logos) for their products
3. **Use wine label scanning** — Apps like Vivino can identify wines from label photos
4. **Self-host images** — For production, store images in `client/public/assets/` or use a CDN (e.g., Cloudinary, AWS S3)
