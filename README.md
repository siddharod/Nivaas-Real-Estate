# NIVAAS — Indian Real Estate Marketplace

**Find a place. Find your space.**

A full-stack real estate marketplace built to simplify property discovery, listing management and property visit scheduling across India.

---

## Overview

Nivaas is a full-stack real estate platform connecting property buyers, sellers and agents through a unified marketplace.

Users can discover properties, apply advanced filters, compare listings, save favourites, manage property listings and schedule property visits.

The platform is built using React, TypeScript, Node.js, Express and MongoDB, with integrations for image storage, email delivery, interactive maps and optional AI-powered property discovery.

## Features

### 1. Property Discovery
- Browse residential and commercial properties.
- Explore properties available for sale and rent.
- Search properties by location and preferences.
- Filter by budget, property type, BHK and other specifications.
- Sort and paginate property results.
- View detailed property information and image galleries.
- Explore featured and recently added properties.

### 2. Property Management
- Create, edit and delete property listings.
- Upload and manage property images.
- Manage property specifications and amenities.
- Maintain RERA-related property information.
- Restrict listing modifications through ownership checks.
- Manage personal property listings.

### 3. Authentication and Security
- User registration and login.
- JWT-based authentication using HTTP-only cookies.
- Password hashing with bcrypt.
- Forgot-password and reset-password functionality.
- Protected routes and role-based authorization.
- Request validation using Zod.
- Security headers, CORS configuration and rate limiting.

### 4. Site Visit Appointments
- Schedule property viewing appointments.
- View available appointment slots.
- Prevent conflicting bookings.
- Manage upcoming and previous appointments.
- Update appointment statuses.
- Email notifications through Nodemailer.

### 5. User Dashboards
- Buyer, seller, agent and administrator access.
- Property listing management.
- Appointment management.
- Profile and password management.
- Recently viewed properties.
- Saved property management.

### 6. Favourites and Comparison
- Add and remove favourite properties.
- View saved listings.
- Compare up to three properties.
- Compare important property specifications.
- View comparison highlights.

### 7. Interactive Maps
- Explore property locations.
- Leaflet map integration.
- OpenStreetMap-based mapping.
- Location-oriented property discovery.

### 8. Administration
- Administrative overview and metrics.
- User management.
- Property management and moderation.
- Appointment oversight.
- Reported listing management.

### 9. AI Property Hub
- Natural-language property search.
- AI-assisted property discovery.
- Property matching based on search preferences.
- Rule-based fallback for search interpretation.
- Optional external property discovery through Firecrawl.
- Feature-flag-controlled AI functionality.

The AI module is optional and the core marketplace can operate independently of it.

---

## Tech Stack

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
| Email | Nodemailer, SMTP |
| Maps | Leaflet, OpenStreetMap |
| Charts | Recharts |
| AI | Gemini API, Firecrawl |
| Testing | Vitest, React Testing Library, Supertest |
| Deployment Configuration | Vercel, Render |

---

## System Architecture

Nivaas follows a decoupled client-server architecture.

```text
                   NIVAAS
                      |
          +-----------+-----------+
          |                       |
       CLIENT                   SERVER
   React + TypeScript      Node.js + Express
          |                       |
          |                    REST APIs
          |                       |
          |              Controllers / Middleware
          |                       |
          |                    Services
          |                       |
          +-----------+-----------+
                      |
                 MongoDB Atlas
                      |
          +-----------+-----------+
          |           |           |
        Users     Properties  Appointments
                      |
              External Services
                      |
          +-----------+-----------+
          |           |           |
       ImageKit    SMTP       AI Services
                              Gemini / Firecrawl
```

## Project Structure

```text
Nivaas-Real-Estate/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── routes/
│   ├── .env.example
│   └── package.json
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
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── .github/
│   └── workflows/
│
├── API_DOCUMENTATION.md
├── ARCHITECTURE.md
├── CONTRIBUTING.md
├── PROJECT_AUDIT.md
├── package.json
├── render.yaml
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js (LTS)
- npm
- Git
- MongoDB Atlas account
- ImageKit account

Optional integrations:

- SMTP account for email delivery
- Gemini API key for AI functionality
- Firecrawl API key for external property discovery

### 1. Clone the Repository

```bash
git clone https://github.com/siddharod/Nivaas-Real-Estate.git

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

Configure `server/.env` using the supplied example file.

Important variables:

| Variable | Description |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT` | Backend server port |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `JWT_EXPIRES_IN` | Token expiration duration |
| `COOKIE_NAME` | Authentication cookie name |
| `CLIENT_URL` | Frontend URL |
| `CORS_ORIGINS` | Allowed frontend origins |
| `SMTP_HOST` | SMTP server hostname |
| `SMTP_PORT` | SMTP server port |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password or app password |
| `EMAIL_FROM` | Sender email address |
| `IMAGEKIT_PUBLIC_KEY` | ImageKit public key |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit private key |
| `IMAGEKIT_URL_ENDPOINT` | ImageKit URL endpoint |
| `ENABLE_AI_HUB` | Enables or disables AI functionality |
| `GEMINI_API_KEY` | Gemini API key |
| `FIRECRAWL_API_KEY` | Firecrawl API key |

Configure your own credentials. Optional integrations can remain disabled when not required.

### 5. Frontend Configuration

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Nivaas
VITE_ENABLE_AI_HUB=false
```

Never expose backend secrets or private API keys through frontend environment variables.

### 6. Seed the Database

Run the seed script:

```bash
npm --prefix server run seed
```

This initializes the database with sample application data and demo accounts.

### 7. Run the Application

Open two terminals from the project root.

**Terminal 1 — Backend**

```bash
npm run dev:server
```

**Terminal 2 — Frontend**

```bash
npm run dev:client
```

### 8. Access the Application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend Health | http://localhost:5000/api/health |
| Featured Properties | http://localhost:5000/api/properties/home-feed |

---

## Demo Accounts

The database seed script provides sample accounts for different roles.

| Role | Email |
|---|---|
| Administrator | admin@nivaas.in |
| Agent | agent@nivaas.in |
| Seller | seller@nivaas.in |
| Buyer | buyer@nivaas.in |

**Demo password:** `Nivaas@123`

These credentials are intended for local demonstration only. Do not use them in production.

---

## API Documentation

All backend API routes are organized under the `/api` prefix.

Detailed endpoint documentation, request parameters and API descriptions are maintained separately:

- [API Documentation](./API_DOCUMENTATION.md)

Main API modules:

| Route Prefix | Responsibility |
|---|---|
| `/api/auth` | Authentication |
| `/api/users` | User profiles and dashboards |
| `/api/properties` | Property discovery and management |
| `/api/appointments` | Site visit scheduling |
| `/api/favorites` | Saved properties |
| `/api/compare` | Property comparison |
| `/api/admin` | Administrative operations |
| `/api/ai` | AI property discovery |
| `/api/public` | Public forms and inquiries |

---

## Testing

Nivaas uses Vitest, React Testing Library and Supertest.

Run the available checks from the project root.

**TypeScript validation**

```bash
npm run typecheck
```

**Backend tests**

```bash
npm run test:server
```

**Frontend tests**

```bash
npm run test:client
```

**Production build**

```bash
npm run build
```

---

## Deployment

The repository includes a Render deployment blueprint and Vercel SPA configuration.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Image Storage | ImageKit |
| Email Delivery | SMTP |

Before deploying:

1. Configure production environment variables.
2. Set the deployed frontend URL in `CLIENT_URL`.
3. Configure the allowed production origins in `CORS_ORIGINS`.
4. Use a strong production JWT secret.
5. Configure HTTPS and secure cookie settings.
6. Verify MongoDB Atlas network access.
7. Configure ImageKit and SMTP credentials.
8. Disable demo accounts and seed credentials in production.
9. Test all major application workflows.

---

## Additional Documentation

| Document | Description |
|---|---|
| [Architecture](./ARCHITECTURE.md) | Application architecture and design |
| [API Documentation](./API_DOCUMENTATION.md) | Backend API reference |
| [Project Audit](./PROJECT_AUDIT.md) | Code quality, security and improvement findings |
| [Contributing](./CONTRIBUTING.md) | Contribution guidelines |

---

## Future Enhancements

- Real-time buyer-agent messaging.
- Property price intelligence and locality analytics.
- Home loan EMI calculator.
- Seller and agent verification workflow.
- Saved searches and smart alerts.
- Centralized notification center.
- Advanced map-based property discovery.
- Role-specific dashboard improvements.

---

## Contributing

Contributions, suggestions and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Run the relevant tests.
5. Submit a pull request with a clear description.

---

**NIVAAS**

*Find a place. Find your space.*

Built with React, TypeScript, Node.js and MongoDB.
