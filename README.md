# NIVAAS — Indian Real Estate Marketplace

<p align="center">
  <strong>Find a place. Find your space.</strong>
</p>

<p align="center">
  A full-stack real estate marketplace designed to simplify property discovery, listing management and site-visit scheduling across India.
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

**Nivaas** is a full-stack Indian real estate marketplace that brings property buyers, sellers and agents together on a single platform.

The application provides a complete property discovery experience, enabling users to explore residential and commercial listings, apply advanced search filters, view detailed property information, compare properties, manage favourites and schedule property visits.

Built using a decoupled React and Node.js architecture, Nivaas combines a responsive frontend with a secure REST API and MongoDB database. It also integrates cloud-based image storage, transactional email services, interactive maps, role-based dashboards and an optional AI-powered Property Hub.

## Features

### 1. Property Discovery & Search
- Browse residential and commercial properties.
- Explore properties available for sale and rent.
- Search properties using location and preferences.
- Apply advanced filters based on budget, property type, BHK and other specifications.
- Backend-driven property filtering and sorting.
- Explore featured properties through the home feed.
- View detailed property information and specifications.
- Browse high-quality property image galleries.

### 2. Property Listing Management
- Create, edit and delete property listings.
- Upload and manage property photographs using ImageKit.
- Manage property specifications, features and amenities.
- Maintain RERA-related property information.
- Ownership-based authorization for listing operations.
- Manage and monitor personal property listings.

### 3. Authentication & Security
- User registration and login.
- JWT-based authentication using HTTP-only cookies.
- Secure password hashing with bcrypt.
- Forgot-password and password-reset functionality.
- Protected application routes.
- Role-based access control.
- Request validation using Zod.
- Input sanitization and API rate limiting.
- Security headers using Helmet.

### 4. Site-Visit Booking
- Schedule property viewing appointments.
- Check available property-visit slots.
- Prevent conflicting appointment bookings.
- Manage upcoming and previous appointments.
- Update appointment statuses.
- Email-based appointment notifications.

### 5. Role-Based User Dashboards
- Personalized buyer dashboard.
- Seller property-management dashboard.
- Agent dashboard.
- Administrative dashboard.
- Recently viewed properties.
- Saved properties and favourites.
- Appointment management.
- Profile and password management.

### 6. Property Comparison & Favourites
- Save properties to favourites.
- Add and remove favourite listings.
- Compare up to three properties side by side.
- Review important property specifications.
- Access recently viewed property listings.

### 7. Interactive Maps
- Explore property locations through interactive maps.
- Leaflet-based map integration.
- OpenStreetMap-powered mapping.
- Location-oriented property discovery.

### 8. AI Property Hub (Optional)
- Natural-language property search.
- AI-assisted property discovery.
- Intelligent property matching.
- Property search based on user preferences.
- Optional external property discovery through Firecrawl.
- Feature-flag-controlled AI functionality.

The core marketplace operates independently of the optional AI module.

---

## Technology Stack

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
| Email Services | Nodemailer, SMTP |
| Maps | Leaflet, OpenStreetMap |
| Charts | Recharts |
| Security | Helmet, CORS, express-rate-limit |
| AI Integration | Gemini API, Firecrawl |
| Frontend Testing | Vitest, React Testing Library |
| Backend Testing | Vitest, Supertest |
| Deployment | Vercel, Render |

---

## System Architecture

Nivaas follows a decoupled client-server architecture, separating the frontend application from backend business logic and database operations.

```text
                         NIVAAS
                            |
              +-------------+-------------+
              |                           |
           CLIENT                       SERVER
      React + TypeScript           Node.js + Express
              |                           |
              |                       REST APIs
              |                           |
              |              +------------+------------+
              |              |            |            |
              |         Controllers  Middleware    Services
              |              |            |            |
              +--------------+------------+------------+
                                         |
                                    MongoDB Atlas
                                         |
                            +------------+------------+
                            |            |            |
                          Users      Properties   Appointments
                                         |
                                 External Services
                                         |
                         +---------------+---------------+
                         |               |               |
                      ImageKit          SMTP        AI Services
                                                    Gemini /
                                                    Firecrawl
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

## Project Structure

```text
Nivaas-Real-Estate/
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
│   │       └── seed.ts
│   │
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── .github/
│   └── workflows/
│
├── render.yaml
├── README.md
├── API_DOCUMENTATION.md
├── ARCHITECTURE.md
├── PROJECT_AUDIT.md
└── CONTRIBUTING.md
```

---

## Getting Started

### Prerequisites

Make sure the following tools and accounts are available:

- Node.js (LTS)
- npm
- Git
- MongoDB Atlas account
- ImageKit account

Optional integrations:

- SMTP account for transactional email delivery.
- Gemini API key for AI functionality.
- Firecrawl API key for external property discovery.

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

For Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

### 4. Backend Configuration

Configure `server/.env` with your credentials and service configuration.

```env
# SERVER CONFIGURATION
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

Use the exact variable names and defaults provided in the repository's `.env.example` files. Configure optional integrations according to your requirements.

### 5. Frontend Configuration

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Nivaas
VITE_ENABLE_AI_HUB=false
```

**Important:** Never expose backend credentials, private API keys, database connection strings or JWT secrets through frontend environment variables.

### 6. Seed Demo Data

Run the database seed script:

```bash
npm --prefix server run seed
```

This initializes the database with sample application data and demonstration accounts.

### 7. Start the Application

Run the backend and frontend in separate terminals from the project root.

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
| Frontend | http://localhost:5173/ |
| Backend Health | http://localhost:5000/api/health |
| Featured Properties | http://localhost:5000/api/properties/home-feed |

---

## Demo Credentials

The following demonstration accounts are created through the database seed script.

**Demo Password:** `Nivaas@123`

| Role | Email |
|---|---|
| Administrator | admin@nivaas.in |
| Agent | agent@nivaas.in |
| Seller | seller@nivaas.in |
| Buyer | buyer@nivaas.in |

These credentials are intended strictly for local development and demonstration purposes. Never use them in a production environment.

---

## REST API Documentation

All backend endpoints are organized under the `/api` prefix.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server and database health |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/logout` | Log out a user |
| GET | `/api/auth/me` | Retrieve current user details |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset account password |

### Properties

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/properties/home-feed` | Retrieve featured properties |
| GET | `/api/properties` | Search and filter properties |
| GET | `/api/properties/:id` | Retrieve property details |
| GET | `/api/properties/my-listings` | Retrieve user's listings |
| POST | `/api/properties` | Create a property listing |
| PATCH | `/api/properties/:id` | Update a property listing |
| DELETE | `/api/properties/:id` | Delete a property listing |
| POST | `/api/properties/:id/report` | Report a property |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/dashboard` | Retrieve user dashboard |
| GET | `/api/users/recently-viewed` | Retrieve recently viewed properties |
| PATCH | `/api/users/profile` | Update user profile |
| PATCH | `/api/users/password` | Change account password |

### Appointments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/appointments/slots/:propertyId` | Retrieve available viewing slots |
| POST | `/api/appointments` | Schedule a property visit |
| GET | `/api/appointments/mine` | Retrieve user appointments |
| PATCH | `/api/appointments/:id/status` | Update appointment status |

### Favourites & Comparison

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/favorites` | Retrieve saved properties |
| GET | `/api/favorites/ids` | Retrieve favourite property IDs |
| POST | `/api/favorites/:propertyId/toggle` | Toggle a property favourite |
| DELETE | `/api/favorites/:propertyId` | Remove a saved property |
| GET | `/api/compare?ids=id1,id2,id3` | Compare selected properties |

### Administration

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/overview` | Retrieve administrative overview |
| GET | `/api/admin/users` | Manage users |
| GET | `/api/admin/properties` | Manage property listings |
| GET | `/api/admin/appointments` | Manage appointments |
| GET | `/api/admin/reports` | Manage reported listings |

### AI & Public

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/ai/status` | Retrieve AI service status |
| POST | `/api/ai/search` | Perform AI-assisted property search |
| POST | `/api/public/newsletter` | Subscribe to newsletter |
| POST | `/api/public/contact` | Submit a contact inquiry |

For detailed request formats, parameters and response structures, refer to [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

---

## Testing & Verification

Nivaas uses Vitest, React Testing Library and Supertest for automated testing.

Run the following commands from the project root:

**TypeScript Validation**

```bash
npm run typecheck
```

**Backend Tests**

```bash
npm run test:server
```

**Frontend Tests**

```bash
npm run test:client
```

**Production Build**

```bash
npm run build
```

### Local Development Verification

The following checks were recorded during local development:

| Component | Result |
|---|---|
| Backend health endpoint | HTTP 200 |
| MongoDB connection | Connected |
| Featured property feed | 6 properties returned |
| Frontend | HTTP 200 |
| Frontend local server | Port 5173 |
| Backend local server | Port 5000 |

Health endpoint: `http://localhost:5000/api/health`

Featured property feed: `http://localhost:5000/api/properties/home-feed`

---

## Production Deployment

Nivaas uses the following deployment architecture:

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Image Storage | ImageKit |
| Transactional Email | SMTP / Brevo |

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

5. Set the health check path:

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

4. Configure the required frontend environment variables.
5. Deploy the application.

The Vercel configuration includes SPA rewrite handling for React Router navigation and nested routes.

### Production Checklist

- Configure MongoDB Atlas network access.
- Generate a strong production JWT secret.
- Configure HTTPS and secure authentication cookies.
- Verify frontend and backend CORS settings.
- Configure ImageKit credentials.
- Verify the SMTP sender identity.
- Configure AI credentials if AI functionality is enabled.
- Disable demonstration accounts and seed credentials in production.
- Test authentication and all major application workflows.

---

## Future Enhancements

Potential improvements planned for future releases:

- Real-time buyer-agent messaging.
- Advanced property recommendation engine.
- Verified seller and agent profiles.
- Property price trend analytics.
- Locality insights and neighbourhood scores.
- Saved-search notifications.
- Advanced appointment scheduling.
- Enhanced AI-powered property discovery.

---

## Contributing

Contributions, feature suggestions and bug reports are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Implement your changes.
4. Run the relevant tests.
5. Submit a pull request with a clear description.

For additional guidelines, refer to [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## License

This project is distributed under the MIT License, provided that the repository includes the corresponding `LICENSE` file.

---

<p align="center">
  <strong>NIVAAS</strong>
  <br />
  Find a place. Find your space.
  <br /><br />
  Built with React, TypeScript, Node.js and MongoDB.
</p>
