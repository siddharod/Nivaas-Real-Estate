# NIVAAS — Indian Real Estate Marketplace

\<p align="center">
&#x20; \<strong>Find a place. Find your space.\</strong>
\</p>

\<p align="center">   A modern, full-stack real estate discovery and property management platform built for the Indian market. \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white](https://img.shields.io/badge/React-19-61DAFB?logo=react\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Express-API-000000?logo=express&logoColor=white](https://img.shields.io/badge/Express-API-000000?logo=express\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/License-MIT-green.svg](https://img.shields.io/badge/License-MIT-green.svg)" /> \</p>

---

## Overview

**Nivaas** is a full-stack Indian real estate marketplace designed to simplify property discovery, listing management and property viewing appointments.

The platform connects buyers, sellers and real estate agents through an intuitive property discovery experience backed by a secure REST API and MongoDB database.

From exploring residential properties and comparing listings to managing appointments and discovering properties through AI-powered search, Nivaas brings essential real estate workflows into one platform.

Built using a decoupled TypeScript architecture, the application emphasizes functionality, security, performance, scalability and user experience.

## Key Features

### Property Discovery

- Browse residential and commercial properties.
- Explore properties available for sale and rent.
- Advanced backend-driven property filtering.
- Search by city, locality, price, BHK and property type.
- Sort by price, relevance and recently added listings.
- Paginated search results.
- Detailed property information and image galleries.

### Property Management

- Create, edit and delete property listings.
- Upload up to four property images through ImageKit.
- Manage property specifications and amenities.
- Property ownership verification.
- RERA registration information.
- Listing status management.

### Authentication & Security

- User registration and login.
- JWT authentication using HTTP-only cookies.
- Secure password hashing with bcrypt.
- Forgot password and email-based password reset.
- Protected routes and role-based authorization.
- Input validation and request sanitization.
- API rate limiting and security headers.

### Viewing Appointments

- Guest and authenticated-user booking.
- Property viewing date and time selection.
- Appointment availability management.
- Conflict prevention for overlapping bookings.
- Appointment confirmation and cancellation.
- Email notifications.

### Personalized Dashboards

- Buyer dashboard.
- Seller dashboard.
- Agent dashboard.
- Admin dashboard.
- Saved properties.
- Recently viewed properties.
- Upcoming and previous appointments.
- Personal listing management.

### Advanced Property Tools

- Interactive property exploration using Leaflet and OpenStreetMap.
- Side-by-side comparison of up to three properties.
- Favorites and recently viewed listings.
- Responsive property galleries.
- Location-based discovery.

### AI Property Hub — Optional Module

- Natural-language property searches.
- AI-powered property matching.
- Structured extraction of budget, location, BHK and amenities.
- Property relevance ranking.
- Match explanations.
- Optional external property discovery using Firecrawl.
- Duplicate detection and retry handling.
- Feature-flag-controlled availability.

The core marketplace remains functional independently of the optional AI module.

---

## Technology Stack

| Layer               | Technologies                             |
| ------------------- | ---------------------------------------- |
| Frontend            | React 19, TypeScript, Vite               |
| Styling             | Tailwind CSS                             |
| Routing             | React Router                             |
| API Integration     | Axios                                    |
| Forms & Validation  | React Hook Form, Zod                     |
| Backend             | Node.js, Express.js, TypeScript          |
| Database            | MongoDB Atlas, Mongoose                  |
| Authentication      | JWT, HTTP-only Cookies, bcrypt           |
| Image Storage       | ImageKit, Multer                         |
| Email               | Nodemailer, SMTP                         |
| Maps                | Leaflet, OpenStreetMap                   |
| Charts              | Recharts                                 |
| Security            | Helmet, CORS, express-rate-limit         |
| AI                  | Gemini API, Firecrawl                    |
| Testing             | Vitest, React Testing Library, Supertest |
| Frontend Deployment | Vercel                                   |
| Backend Deployment  | Render                                   |

---

## Architecture Overview

Nivaas follows a decoupled client-server architecture.

```text
                  NIVAAS PLATFORM
                         |
             +-----------+-----------+
             |                       |
        CLIENT APP               SERVER API
        React + Vite          Node + Express
             |                       |
             |                  Middleware
             |                       |
             |             +---------+---------+
             |             |         |         |
             |          Routes   Controllers  Services
             |                       |
             +-----------------------+
                                     |
                              MongoDB Atlas
                                     |
                    +----------------+----------------+
                    |                |                |
                  Users          Properties      Appointments
                    |
              External Services
                    |
         +----------+----------+-----------+
         |          |          |           |
       ImageKit   SMTP      Firecrawl    AI API
         |
     Property Images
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
│   │   │   └── Axios client and API wrappers
│   │   │
│   │   ├── components/
│   │   │   └── Reusable UI components
│   │   │
│   │   ├── context/
│   │   │   └── Auth, Theme, Compare and Toast
│   │   │
│   │   ├── hooks/
│   │   │   └── Custom React hooks
│   │   │
│   │   ├── pages/
│   │   │   └── Public, User, Admin and AI pages
│   │   │
│   │   └── routes/
│   │       └── Protected routes and role guards
│   │
│   └── vercel.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── Database, environment and services
│   │   │
│   │   ├── controllers/
│   │   │   └── Request controllers
│   │   │
│   │   ├── middleware/
│   │   │   └── Authentication, RBAC and validation
│   │   │
│   │   ├── models/
│   │   │   └── Mongoose database models
│   │   │
│   │   ├── routes/
│   │   │   └── REST API routes
│   │   │
│   │   ├── services/
│   │   │   └── Business logic and email services
│   │   │
│   │   ├── templates/
│   │   │   └── HTML email templates
│   │   │
│   │   ├── validators/
│   │   │   └── Zod validation schemas
│   │   │
│   │   └── scripts/
│   │       └── seed.ts
│   │
│   └── tests/
│       └── Backend integration tests
│
├── render.yaml
└── README.md
```

---

## Getting Started

### Prerequisites

Install the following before running the application:

- Node.js (LTS)
- npm
- MongoDB Atlas account
- ImageKit account
- SMTP email service account

Optional:

- Gemini API key
- Firecrawl API key

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Nivaas-Real-Estate.git

cd Nivaas-Real-Estate
```

### 2. Install Dependencies

```bash
npm --prefix server install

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

On Windows PowerShell, use `Copy-Item` instead of `cp` if necessary.

Configure the required credentials in the respective files.

### 4. Backend Environment Configuration

Create `server/.env`:

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
COOKIE_NAME=nivaas_token

CLIENT_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173

# SMTP
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_login
SMTP_PASS=your_smtp_key
EMAIL_FROM=Nivaas <your_verified_email@example.com>

# IMAGEKIT
IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_endpoint

# OPTIONAL AI
ENABLE_AI_HUB=false
GEMINI_API_KEY=
FIRECRAWL_API_KEY=
```

### 5. Frontend Environment Configuration

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api

VITE_APP_NAME=Nivaas

VITE_ENABLE_AI_HUB=false
```

**Security:** Never commit actual `.env` files or expose backend secrets in frontend variables.

### 6. Seed Demo Data

```bash
npm --prefix server run seed
```

This creates sample users, properties, appointments and reports if the seed script is configured for your environment.

### 7. Start the Application

Open two terminals.

**Terminal 1 — Backend**

```bash
npm run dev:server
```

**Terminal 2 — Frontend**

```bash
npm run dev:client
```

### 8. Open the Application

| Service            | Local URL                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| Frontend           | [http://localhost:5173/](http://localhost:5173/)                                                 |
| Backend Health     | [http://localhost:5000/api/health](http://localhost:5000/api/health)                             |
| Property Home Feed | [http://localhost:5000/api/properties/home-feed](http://localhost:5000/api/properties/home-feed) |

---

## Demo Accounts

The following demo accounts are created by the seed script.

**Demo password:** `Nivaas@123`

| Role   | Email                                        |
| ------ | -------------------------------------------- |
| Admin  | [admin@nivaas.in](mailto\:admin@nivaas.in)   |
| Agent  | [agent@nivaas.in](mailto\:agent@nivaas.in)   |
| Seller | [seller@nivaas.in](mailto\:seller@nivaas.in) |
| Buyer  | [buyer@nivaas.in](mailto\:buyer@nivaas.in)   |

These credentials are intended exclusively for local development and demonstrations. Change or disable them before production deployment.

---

## REST API Documentation

The backend exposes RESTful endpoints under `/api`.

### Health & Authentication

| Method | Endpoint                    | Description                |
| ------ | --------------------------- | -------------------------- |
| GET    | `/api/health`               | Server and database health |
| POST   | `/api/auth/register`        | Register a user            |
| POST   | `/api/auth/login`           | Authenticate user          |
| POST   | `/api/auth/logout`          | Logout                     |
| GET    | `/api/auth/me`              | Current authenticated user |
| POST   | `/api/auth/forgot-password` | Request password reset     |
| POST   | `/api/auth/reset-password`  | Reset password             |

### Users & Dashboard

| Method | Endpoint                     | Description                |
| ------ | ---------------------------- | -------------------------- |
| GET    | `/api/users/dashboard`       | Dashboard information      |
| GET    | `/api/users/recently-viewed` | Recently viewed properties |
| PATCH  | `/api/users/profile`         | Update profile             |
| PATCH  | `/api/users/password`        | Change password            |

### Properties

| Method | Endpoint                      | Description                  |
| ------ | ----------------------------- | ---------------------------- |
| GET    | `/api/properties/home-feed`   | Featured property feed       |
| GET    | `/api/properties`             | Browse and filter properties |
| GET    | `/api/properties/:id`         | Property details             |
| GET    | `/api/properties/my-listings` | User listings                |
| POST   | `/api/properties`             | Create listing               |
| PATCH  | `/api/properties/:id`         | Update listing               |
| DELETE | `/api/properties/:id`         | Delete listing               |
| POST   | `/api/properties/:id/report`  | Report listing               |

### Appointments

| Method | Endpoint                              | Description               |
| ------ | ------------------------------------- | ------------------------- |
| GET    | `/api/appointments/slots/:propertyId` | Available viewing slots   |
| POST   | `/api/appointments`                   | Book a viewing            |
| GET    | `/api/appointments/mine`              | User appointments         |
| PATCH  | `/api/appointments/:id/status`        | Update appointment status |

### Favorites & Comparison

| Method | Endpoint                            | Description           |
| ------ | ----------------------------------- | --------------------- |
| GET    | `/api/favorites`                    | Saved properties      |
| GET    | `/api/favorites/ids`                | Favorite property IDs |
| POST   | `/api/favorites/:propertyId/toggle` | Toggle favorite       |
| DELETE | `/api/favorites/:propertyId`        | Remove favorite       |
| GET    | `/api/compare?ids=id1,id2,id3`      | Compare properties    |

### Administration

| Method | Endpoint                  | Description         |
| ------ | ------------------------- | ------------------- |
| GET    | `/api/admin/overview`     | Admin statistics    |
| GET    | `/api/admin/users`        | Manage users        |
| GET    | `/api/admin/properties`   | Manage listings     |
| GET    | `/api/admin/appointments` | Manage appointments |
| GET    | `/api/admin/reports`      | Manage reports      |

### AI & Public Endpoints

| Method | Endpoint                 | Description             |
| ------ | ------------------------ | ----------------------- |
| GET    | `/api/ai/status`         | AI availability         |
| POST   | `/api/ai/search`         | AI property search      |
| POST   | `/api/public/newsletter` | Newsletter subscription |
| POST   | `/api/public/contact`    | Contact submission      |

Refer to the backend implementation for request schemas, response formats and authorization requirements.

---

## Testing & Code Quality

Run the following commands from the project root:

```bash
# TypeScript checks
npm run typecheck

# Backend integration tests
npm run test:server

# Frontend tests
npm run test:client

# Production build
npm run build
```

The project uses automated testing tools to validate important application workflows, including authentication, property management, appointments and API behavior.

---

## Deployment

Nivaas uses a decoupled deployment architecture.

| Component     | Hosting       |
| ------------- | ------------- |
| Frontend      | Vercel        |
| Backend       | Render        |
| Database      | MongoDB Atlas |
| Image Storage | ImageKit      |
| Email         | Brevo SMTP    |

### 1. MongoDB Atlas

- Create a MongoDB Atlas cluster.
- Configure database access credentials.
- Configure network access for your deployment.
- Add the connection string to the Render environment.

### 2. ImageKit

- Create an ImageKit account.
- Copy the Public Key, Private Key and URL Endpoint.
- Configure the credentials in Render environment variables.

### 3. Render — Backend

- Connect your GitHub repository.
- Set the root directory to `server`.
- Configure the build command:

```bash
npm install && npm run build
```

- Configure the start command:

```bash
npm run start
```

- Set the health check path:

```text
/api/health
```

- Configure all production environment variables.
- Set the production frontend URL in `CLIENT_URL` and `CORS_ORIGINS`.

### 4. Vercel — Frontend

- Import the GitHub repository.
- Set the root directory to `client`.
- Configure the production API URL:

```env
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api
```

- Configure `VITE_ENABLE_AI_HUB` according to the backend AI feature setting.
- Deploy the application.

Ensure that the Vercel SPA rewrite configuration supports direct navigation and refreshes on nested routes.

### 5. Production Verification

After deployment, verify:

- User registration and login.
- Cookie-based authentication.
- Password reset emails.
- Property image uploads.
- Property creation and editing.
- Search and filters.
- Viewing appointment booking.
- Appointment conflict prevention.
- Dashboard access.
- API CORS configuration.
- Deep-link navigation.

---

## Security Considerations

Nivaas follows several important security practices:

- Password hashing using bcrypt.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Role-based access control.
- Property ownership authorization.
- Request validation using Zod.
- Helmet security headers.
- Configured CORS allowlist.
- API rate limiting.
- Protected environment variables.
- Secure password reset workflows.

Never expose database credentials, JWT secrets, SMTP credentials, ImageKit private keys or AI API keys in frontend code or public repositories.

---

## Future Enhancements

Potential future improvements include:

- Real-time buyer-agent messaging.
- Advanced property recommendations.
- Agent verification workflows.
- Property price trend analytics.
- More detailed locality insights.
- Saved search alerts.
- Advanced appointment scheduling.
- Additional AI-powered discovery capabilities.

---

## Project Information

**Project:** Nivaas — Indian Real Estate Marketplace
**Category:** Full-Stack Web Development
**Architecture:** Decoupled Client-Server
**Frontend:** React + TypeScript
**Backend:** Node.js + Express
**Database:** MongoDB Atlas

---

\<p align="center">
&#x20; \<strong>NIVAAS\</strong>
&#x20; \<br/>
&#x20; Find a place. Find your space.
&#x20; \<br/>\<br/>
&#x20; Built with React, TypeScript, Node.js and MongoDB.
\</p>
