# Nivaas — Indian Real Estate Marketplace

> *"Find a place. Find your space."*

Nivaas is a full-stack Indian real estate marketplace built with a decoupled TypeScript architecture (`client/` + `server/`), featuring RERA-aware property listings, backend-driven search & filtering, OpenStreetMap exploration, conflict-free site-visit booking, side-by-side comparison, role-based dashboards, and an optional AI Property Hub.

---

## Tech Stack

- **Frontend (`client/`)**: React 19, TypeScript (strict), Vite, Tailwind CSS, React Router, Axios, React Hook Form + Zod, Lucide React, Recharts, Leaflet + OpenStreetMap, Vitest + React Testing Library.
- **Backend (`server/`)**: Node.js, Express, TypeScript (strict), MongoDB Atlas + Mongoose, JWT (HTTP-only cookies), `bcrypt`, Nodemailer, Multer, ImageKit SDK, Helmet, `express-rate-limit`, Zod, Vitest + Supertest.

---

## Architecture Overview

```text
NIVAAS/
├── client/                 # Vite + React frontend (Vercel)
│   ├── public/             # robots.txt, sitemap.xml
│   ├── vercel.json         # SPA rewrite rules for deep links
│   └── src/
│       ├── api/            # Axios client & typed API wrappers
│       ├── components/     # UI primitives, Navbar/Footer, PropertyCard, Gallery, Map
│       ├── context/        # AuthContext, ThemeContext, CompareContext, ToastContext
│       ├── hooks/          # useDebounce, useSEO
│       ├── pages/          # 24 lazy-loaded pages (Public, User, Admin, AI)
│       └── routes/         # ProtectedRoute & RoleRoute guards
├── server/                 # Express + Mongoose backend (Render)
│   ├── src/
│   │   ├── config/         # env (Zod), db, mailer, imagekit
│   │   ├── controllers/    # HTTP controllers
│   │   ├── middleware/     # auth, rbac, sanitize, validate, rateLimiter, upload, errorHandler
│   │   ├── models/         # User, Property, Appointment, Favorite, RecentlyViewed, Report, PublicInquiry
│   │   ├── routes/         # /api/auth, /api/users, /api/properties, /api/appointments, /api/favorites, /api/compare, /api/admin, /api/ai, /api/public
│   │   ├── services/       # Business logic & email dispatch
│   │   ├── templates/      # Editorial HTML email templates
│   │   ├── validators/     # Zod schemas
│   │   └── scripts/seed.ts # Demo users, properties, appointments & reports
│   └── tests/              # Supertest + MongoMemoryServer integration suites
└── render.yaml             # Render deployment blueprint
```

---

## Environment Variables

### Server (`server/.env`)
Copy `server/.env.example` to `server/.env`:
- `NODE_ENV` (`development` | `production`)
- `PORT` (`5000`)
- `MONGODB_URI` (MongoDB Atlas connection string)
- `JWT_SECRET`, `JWT_EXPIRES_IN` (`7d`), `COOKIE_NAME` (`nivaas_token`)
- `CLIENT_URL`, `CORS_ORIGINS` (comma-separated allowlist, e.g. `http://localhost:5173,https://nivaas.vercel.app`)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT`
- `ENABLE_AI_HUB` (`false` by default), `GEMINI_API_KEY` (optional), `FIRECRAWL_API_KEY` (optional)

### Client (`client/.env`)
Copy `client/.env.example` to `client/.env`:
- `VITE_API_URL` (`http://localhost:5000/api` locally, or your Render API URL in production)
- `VITE_APP_NAME` (`Nivaas`)
- `VITE_ENABLE_AI_HUB` (`false` or `true`)

---

## Local Development

```powershell
# Install dependencies
npm --prefix server install
npm --prefix client install

# Seed demo data (optional, idempotent)
npm --prefix server run seed

# Run backend & frontend in separate terminals
npm run dev:server
npm run dev:client
```

### Demo Accounts (created by `npm --prefix server run seed`)
Password for all demo accounts: `Nivaas@123`
- **Admin**: `admin@nivaas.in`
- **Agent**: `agent@nivaas.in`
- **Seller**: `seller@nivaas.in`
- **Buyer**: `buyer@nivaas.in`

---

## Testing & Verification

```powershell
npm run typecheck
npm run test:server
npm run test:client
npm run build
```

---

## REST API Summary

- `GET /api/health` — Server and MongoDB status
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`
- `GET /api/users/dashboard`, `GET /api/users/recently-viewed`, `PATCH /api/users/profile`, `PATCH /api/users/password`
- `GET /api/properties/home-feed`, `GET /api/properties`, `GET /api/properties/:id`, `GET /api/properties/my-listings`
- `POST /api/properties`, `PATCH /api/properties/:id`, `DELETE /api/properties/:id`, `POST /api/properties/:id/report`
- `GET /api/appointments/slots/:propertyId`, `POST /api/appointments`, `GET /api/appointments/mine`, `PATCH /api/appointments/:id/status`
- `GET /api/favorites`, `GET /api/favorites/ids`, `POST /api/favorites/:propertyId/toggle`, `DELETE /api/favorites/:propertyId`
- `GET /api/compare?ids=id1,id2,id3`
- `GET /api/admin/overview`, `/users`, `/properties`, `/appointments`, `/reports`
- `GET /api/ai/status`, `POST /api/ai/search` (gated by `ENABLE_AI_HUB`)
- `POST /api/public/newsletter`, `POST /api/public/contact`

---

## Production Deployment

1. **MongoDB Atlas**: Create a cluster, allow Render outbound IPs (or `0.0.0.0/0` with strong credentials), and set `MONGODB_URI`.
2. **ImageKit**: Create an account and copy Public Key, Private Key, and URL Endpoint into `server` env vars.
3. **Render (`server/`)**: Deploy using `render.yaml` (`rootDir: server`, `buildCommand: npm install && npm run build`, `startCommand: npm run start`, health check `/api/health`). Set `NODE_ENV=production`, `CLIENT_URL`, and `CORS_ORIGINS` to your Vercel domain.
4. **Vercel (`client/`)**: Import the repo with Root Directory set to `client`. `client/vercel.json` handles React Router SPA rewrites so deep links and dashboard refreshes work cleanly. Set `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
