# NIVAAS — Indian Real Estate Marketplace

<p align="center">
  <strong>Find a place. Find your space.</strong>
</p>

<<<<<<< HEAD
<p align="center">
  A modern, full-stack real estate marketplace built to simplify property discovery, listing management and site-visit scheduling across India.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-API-000000?logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-Frontend-646CFF?logo=vite&logoColor=white" />
</p>

---

## Overview

**Nivaas** is a full-stack Indian real estate marketplace designed to connect property buyers, sellers and agents through a unified digital platform.

The application provides an end-to-end property discovery experience, allowing users to explore listings, apply advanced filters, view property details, compare properties, save favorites and schedule property visits.

Built with a decoupled React and Node.js architecture, Nivaas combines a responsive frontend with a secure REST API and MongoDB database.

The platform also incorporates RERA-aware property information, interactive map exploration, role-based dashboards and an optional AI-powered Property Hub for intelligent property discovery.

## Features

### 1. Property Discovery & Search
- Browse residential and commercial properties.
- Explore properties available for sale and rent.
- Advanced property search and filtering.
- Filter by location, budget, property type and BHK.
- Backend-driven filtering and sorting.
- Featured property home feed.
- Detailed property information pages.
- Image galleries for property listings.

### 2. Property Listing Management
- Create new property listings.
- Edit and delete existing listings.
- Upload property photographs using ImageKit.
- Manage property specifications and amenities.
- RERA-related property information.
- Ownership-based listing authorization.
- Manage personal property listings.

### 3. Authentication & Security
- User registration and login.
- JWT-based authentication.
- HTTP-only cookie authentication.
- Secure password hashing using bcrypt.
- Forgot-password and reset-password functionality.
- Protected routes and role-based access control.
- Input validation and request sanitization.
- API rate limiting and security headers.

### 4. Site-Visit Booking
- Schedule property viewing appointments.
- Check available appointment slots.
- Prevent conflicting appointments.
- Manage upcoming and previous appointments.
- Update appointment statuses.
- Email-based appointment notifications.

### 5. User Dashboards
- Personalized buyer dashboard.
- Seller property management dashboard.
- Agent dashboard.
- Administrative dashboard.
- Recently viewed properties.
- Saved properties and favorites.
- Appointment management.
- Profile and password management.

### 6. Property Comparison & Favorites
- Save properties to favorites.
- Add and remove favorite listings.
- Compare up to three properties side by side.
- Review important property specifications.
- Access recently viewed listings.

### 7. Interactive Maps
- Explore property locations.
- Interactive map integration using Leaflet.
- OpenStreetMap-based mapping.
- Location-oriented property discovery.

### 8. AI Property Hub (Optional)
- Natural-language property search.
- AI-assisted property discovery.
- Intelligent property matching.
- Property search using user preferences.
- Optional external property discovery using Firecrawl.
- Feature-flag-controlled AI functionality.

The core marketplace is designed to work independently of the optional AI module.
=======
Nivaas is a full-stack Indian real estate marketplace connecting buyers, tenants, property owners, and RERA-registered advisors. It features verified listing workflows, backend-driven search, split-screen OpenStreetMap discovery with visible-bounds filtering and nearby amenities, real-time Socket.IO messaging, Property Price Intelligence, an integrated Home Loan EMI calculator, saved search smart alerts, and an optional AI Property Hub.
>>>>>>> 8063c6e (Updated project files and features)

---

## Live Demo & Media Placeholders

<<<<<<< HEAD
| Category | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| API Communication | Axios |
| Forms | React Hook Form |
| Validation | Zod |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt, HTTP-only Cookies |
| Image Storage | ImageKit, Multer |
| Email Services | Nodemailer, SMTP, Brevo |
| Maps | Leaflet, OpenStreetMap |
| Charts | Recharts |
| Security | Helmet, CORS, express-rate-limit |
| AI Integration | Gemini API, Firecrawl |
| Frontend Testing | Vitest, React Testing Library |
| Backend Testing | Vitest, Supertest |
| Deployment | Vercel, Render |

---

## System Architecture

Nivaas follows a decoupled client-server architecture.

```text
                    NIVAAS
                      |
          +-----------+-----------+
          |                       |
       CLIENT                  SERVER
   React + TypeScript      Node + Express
          |                       |
          |                  REST APIs
          |                       |
          |              +--------+--------+
          |              |        |        |
          |          Controllers Middleware Services
          |                       |
          +-----------------------+
                                  |
                            MONGODB ATLAS
                                  |
                    +-------------+-------------+
                    |             |             |
                  Users       Properties    Appointments
                                  |
                         EXTERNAL SERVICES
                                  |
                +-----------------+----------------+
                |                 |                |
              ImageKit          Brevo          AI Services
                |                 |                |
          Property Images   Email Delivery    Gemini / Firecrawl
```

### Project Structure

```text
NIVAAS/
│
├── client/
│   ├── public/
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   │
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── routes/
│   │
│   ├── vercel.json
│   └── .env.example
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── templates/
│   │   ├── validators/
│   │   └── scripts/
│   │       └── seed.ts
│   │
│   ├── tests/
│   └── .env.example
│
├── render.yaml
└── README.md
```

### Architecture Responsibilities

| Directory | Responsibility |
|---|---|
| `client/src/api` | Axios configuration and API integration |
| `client/src/components` | Reusable UI components |
| `client/src/context` | Authentication, theme, comparison and toast state |
| `client/src/hooks` | Custom React hooks |
| `client/src/pages` | Application pages |
| `client/src/routes` | Protected routes and role-based guards |
| `server/src/config` | Environment, database and external service configuration |
| `server/src/controllers` | HTTP request handling |
| `server/src/middleware` | Authentication, authorization, validation and security |
| `server/src/models` | MongoDB schemas and models |
| `server/src/routes` | REST API route definitions |
| `server/src/services` | Business logic and email services |
| `server/src/validators` | Zod validation schemas |
| `server/src/scripts` | Database seeding scripts |

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS)
- npm
- MongoDB Atlas account
- Git
- ImageKit account

Optional integrations:

- Brevo SMTP account
- Gemini API key
- Firecrawl API key

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Nivaas-Real-Estate.git

cd Nivaas-Real-Estate
```

### 2. Install Dependencies

Install backend dependencies:

```bash
npm --prefix server install
```

Install frontend dependencies:

```bash
npm --prefix client install
```

### 3. Configure Environment Variables

Create the backend environment file:

```bash
cp server/.env.example server/.env
```

Create the frontend environment file:

```bash
cp client/.env.example client/.env
```

On Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

### 4. Backend Configuration

Configure `server/.env`:

```env
# SERVER
NODE_ENV=development
PORT=5000

# DATABASE
MONGODB_URI=your_mongodb_connection_string

# AUTHENTICATION
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
COOKIE_NAME=nivaas_token

# FRONTEND & CORS
CLIENT_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173

# EMAIL CONFIGURATION
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_login
SMTP_PASS=your_smtp_key
EMAIL_FROM=Nivaas <your_verified_email@example.com>

# IMAGEKIT
IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint

# AI CONFIGURATION
ENABLE_AI_HUB=false
GEMINI_API_KEY=
FIRECRAWL_API_KEY=
```

Use the actual variable names and defaults from the supplied `.env.example` files if they differ.

### 5. Frontend Configuration

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api

VITE_APP_NAME=Nivaas

VITE_ENABLE_AI_HUB=false
```

**Important:** Never expose backend credentials or private API keys through frontend environment variables.

### 6. Seed Demo Data

Run the database seed script:

```bash
=======
- **Frontend (Vercel)**: `https://<your-vercel-app>.vercel.app` *(Deploy `client/` to populate)*
- **Backend API (Render)**: `https://<your-render-api>.onrender.com/api/health` *(Deploy `server/` to populate)*
- **Screenshots**: Add UI screenshots of Home, Explore Split-Map, Price Intelligence, and Messaging under `docs/screenshots/`.
- **Demo Video**: Link your walkthrough recording here once published.

---

## Key Features

- **Advanced Property Search & Split-Screen Map Discovery**: Filter by city, locality, Buy/Rent, property type, INR budget, BHK, carpet area, furnishing, amenities, possession status, Nivaas Verified status, and visible Leaflet map bounds (`neLat`, `neLng`, `swLat`, `swLng`), plus OpenStreetMap Overpass nearby amenities (schools, hospitals, metro, railway, bus stops, shopping).
- **Property Price Intelligence & Home Loan EMI Calculator**: Real MongoDB aggregations computing locality averages, ₹/sq.ft benchmarks, monthly listing trends, residential vs. commercial splits, budget distribution, sample-size transparency, and an interactive Home Loan EMI calculator with principal vs. interest charts.
- **Real-Time Buyer–Seller Messaging (Socket.IO)**: Cookie-authenticated Socket.IO chat with 1-on-1 property conversations, unread counters, read receipts, online/offline presence, and idempotent message persistence.
- **Property Verification System**: Sellers/agents upload supporting ownership/authorization documents (PDF/JPG/PNG via ImageKit); Admins approve or reject with reasons and full history. Nivaas platform verification is kept strictly separate from government RERA registration.
- **Saved Searches & Centralized Notification Center**: Name and save filter sets, toggle in-app/email alerts with duplicate-alert prevention, and manage all notifications and preferences in `/notifications`.
- **Appointments, Favorites & Comparison**: Conflict-free IST viewing slots (guest & member) backed by a MongoDB partial unique index, shortlist saving, and up-to-3 side-by-side comparison.
- **Role-Specific Dashboards & Admin Console**: Tailored Buyer, Seller, Agent, and Admin workspaces with Recharts analytics and moderation queues.
- **Optional AI Property Hub**: Natural-language search intent parsing (`ENABLE_AI_HUB` / `VITE_ENABLE_AI_HUB`), graceful disabled state, and optional Firecrawl web discovery.

---

## Technology Stack

- **Frontend**: React 19, TypeScript (strict), Vite, Tailwind CSS, React Router, Axios, React Hook Form, Zod, Lucide React, Recharts, Leaflet, OpenStreetMap, Socket.IO Client, Vitest + React Testing Library.
- **Backend**: Node.js, Express, TypeScript (strict), MongoDB Atlas, Mongoose, Socket.IO, JWT (HTTP-only cookies), bcrypt, Nodemailer, Multer, ImageKit, Helmet, express-rate-limit, Zod, Vitest + Supertest.

---

## Architecture & Schema

See [ARCHITECTURE.md](ARCHITECTURE.md) for system diagrams and [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for endpoint contracts.

```text
NIVAAS/
├── .github/workflows/ci.yml   # GitHub Actions CI pipeline
├── client/                    # React + TypeScript + Vite SPA (Vercel)
├── server/                    # Express + Socket.IO + Mongoose API (Render)
├── ARCHITECTURE.md
├── API_DOCUMENTATION.md
├── PROJECT_AUDIT.md
├── CONTRIBUTING.md
└── render.yaml
```

### Core Collections
`User`, `Property` (with `nivaasVerification` & `2dsphere` index), `Appointment` (partial unique slot index), `Conversation`, `Message`, `SavedSearch`, `Notification`, `Favorite`, `RecentlyViewed`, `Report`, `NewsletterSubscriber`, `ContactInquiry`.

---

## Installation & Local Development

```powershell
# 1. Install dependencies
npm --prefix server install
npm --prefix client install

# 2. Configure environment files
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
# Edit server\.env with your MongoDB Atlas URI, JWT_SECRET, SMTP, and ImageKit keys

# 3. Seed demo users & curated Indian listings (optional)
>>>>>>> 8063c6e (Updated project files and features)
npm --prefix server run seed
```

<<<<<<< HEAD
This populates the database with sample users, properties, appointments and reports.

### 7. Start the Application

Run the backend and frontend in separate terminals.

**Terminal 1 — Backend**

```bash
=======
# 4. Start backend & frontend in separate terminals
>>>>>>> 8063c6e (Updated project files and features)
npm run dev:server
```

**Terminal 2 — Frontend**

```bash
npm run dev:client
```

<<<<<<< HEAD
### 8. Access the Application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173/ |
| Backend Health | http://localhost:5000/api/health |
| Featured Properties | http://localhost:5000/api/properties/home-feed |

---



---

## REST API Documentation

All backend endpoints are available under the `/api` prefix.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server and database health |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/logout` | User logout |
| GET | `/api/auth/me` | Current user details |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |

### Properties

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/properties/home-feed` | Featured property feed |
| GET | `/api/properties` | Search and filter properties |
| GET | `/api/properties/:id` | Property details |
| GET | `/api/properties/my-listings` | User's listings |
| POST | `/api/properties` | Create property |
| PATCH | `/api/properties/:id` | Update property |
| DELETE | `/api/properties/:id` | Delete property |
| POST | `/api/properties/:id/report` | Report property |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/dashboard` | User dashboard |
| GET | `/api/users/recently-viewed` | Recently viewed listings |
| PATCH | `/api/users/profile` | Update profile |
| PATCH | `/api/users/password` | Change password |

### Appointments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/appointments/slots/:propertyId` | Available viewing slots |
| POST | `/api/appointments` | Book a property visit |
| GET | `/api/appointments/mine` | User appointments |
| PATCH | `/api/appointments/:id/status` | Update appointment status |

### Favorites & Comparison

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/favorites` | Get saved properties |
| GET | `/api/favorites/ids` | Get favorite IDs |
| POST | `/api/favorites/:propertyId/toggle` | Toggle favorite |
| DELETE | `/api/favorites/:propertyId` | Remove favorite |
| GET | `/api/compare?ids=id1,id2,id3` | Compare properties |

### Administration

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/overview` | Admin overview |
| GET | `/api/admin/users` | User management |
| GET | `/api/admin/properties` | Property management |
| GET | `/api/admin/appointments` | Appointment management |
| GET | `/api/admin/reports` | Report management |

### AI & Public

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/ai/status` | AI service status |
| POST | `/api/ai/search` | AI property search |
| POST | `/api/public/newsletter` | Newsletter subscription |
| POST | `/api/public/contact` | Contact form |
=======
### Demo Accounts (`npm --prefix server run seed`)
Password for all demo accounts: `Nivaas@123`
- **Admin**: `admin@nivaas.in`
- **Agent**: `agent@nivaas.in`
- **Seller**: `seller@nivaas.in`
- **Buyer**: `buyer@nivaas.in`
>>>>>>> 8063c6e (Updated project files and features)

---

## Testing & Verification

Nivaas includes automated testing using Vitest, React Testing Library and Supertest.

Run the following commands from the project root:

```bash
# TypeScript validation
npm run typecheck

# Backend tests
npm run test:server

# Frontend tests
npm run test:client

# Production build
npm run build
```

### Local Development Verification

<<<<<<< HEAD
The following checks were performed during local development:

| Component | Result |
|---|---|
| Backend health endpoint | HTTP 200 |
| MongoDB connection | Connected |
| Featured property feed | 6 properties returned |
| Frontend | HTTP 200 |
| Frontend local server | Port 5173 |
| Backend local server | Port 5000 |

Health endpoint:

`http://localhost:5000/api/health`

Featured property feed:

`http://localhost:5000/api/properties/home-feed`
=======
## Security Highlights

- HTTP-only JWT cookies (`sameSite: 'none'; secure: true` in production) shared across REST and Socket.IO handshakes.
- Deep query/body NoSQL operator sanitization, Zod schema validation, file magic-byte signature verification, HTML escaping in email templates and Leaflet map popups, strict CORS allowlists, and route-specific rate limiters (`auth`, `ai`, `messages`).
- No secrets are ever exposed in `client/` bundles.
>>>>>>> 8063c6e (Updated project files and features)

---

## Deployment (Vercel + Render + MongoDB Atlas)

<<<<<<< HEAD
Nivaas uses the following deployment architecture:

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Image Storage | ImageKit |
| Transactional Email | Brevo SMTP |

### Backend Deployment — Render

1. Connect the GitHub repository to Render.
2. Set the root directory to `server`.
3. Configure the build command:

```bash
npm install && npm run build
```

4. Configure the start command:

```bash
npm run start
```

5. Configure the health check path:

```text
/api/health
```

6. Add all required production environment variables.
7. Configure `CLIENT_URL` and `CORS_ORIGINS` with the deployed frontend domain.

### Frontend Deployment — Vercel

1. Import the GitHub repository into Vercel.
2. Set the root directory to `client`.
3. Configure the production API URL:

```env
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api
```

4. Configure the AI feature flag.
5. Deploy the application.

The Vercel configuration includes SPA rewrite handling for React Router navigation and nested routes.

### Production Checklist

- Configure MongoDB Atlas network access.
- Use strong production JWT secrets.
- Configure HTTPS and secure cookies.
- Verify frontend/backend CORS settings.
- Configure ImageKit credentials.
- Verify the Brevo sender identity.
- Configure production AI credentials if AI is enabled.
- Disable demo accounts and seed credentials.
- Test authentication and all major workflows.

---

## Future Enhancements

Potential improvements for future releases:

- Real-time buyer-agent messaging.
- Advanced property recommendation engine.
- Verified seller and agent profiles.
- Property price trend analytics.
- Locality insights and neighborhood scores.
- Saved search notifications.
- Advanced appointment scheduling.
- Enhanced AI-based property discovery.

---

## Contributing

Contributions, feature suggestions and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your implementation.
5. Submit a pull request with a clear description.

---

## License

This project is distributed under the MIT License. See the `LICENSE` file for details if included in the repository.

---

<p align="center">
  <strong>NIVAAS</strong>
  <br/>
  Find a place. Find your space.
  <br/><br/>
  Built with React, TypeScript, Node.js and MongoDB.
</p>
=======
1. **MongoDB Atlas**: Provision cluster, configure network access, copy `MONGODB_URI`.
2. **Render (`server/`)**: Use `render.yaml` (`rootDir: server`, `buildCommand: npm install && npm run build`, `startCommand: npm run start`, health check `/api/health`). Set `NODE_ENV=production`, `CLIENT_URL`, `CORS_ORIGINS`, `MONGODB_URI`, `JWT_SECRET`, SMTP, and ImageKit keys.
3. **Vercel (`client/`)**: Import repo with Root Directory `client`. `client/vercel.json` handles SPA rewrites. Set `VITE_API_URL=https://<render-service>.onrender.com/api`.

---

## Roadmap

- Multi-language Indian regional support (Hindi, Marathi, Kannada).
- Automated Playwright browser E2E suite in CI alongside Vitest integration tests.
- Saved property price-history sparkline tracking over extended time horizons.
>>>>>>> 8063c6e (Updated project files and features)
