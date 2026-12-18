# NIVAAS — Indian Real Estate Marketplace

<p align="center">
  <strong>Find a place. Find your space.</strong>
</p>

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
- Paginated property results.

### 2. Property Listing Management
- Create new property listings.
- Edit and delete existing listings.
- Upload property photographs using ImageKit.
- Manage property specifications and amenities.
- RERA-related property information.
- Ownership-based listing authorization.
- Manage personal property listings.
- Property status management.

### 3. Authentication & Security
- User registration and login.
- JWT-based authentication.
- HTTP-only cookie authentication.
- Secure password hashing using bcrypt.
- Forgot-password and reset-password functionality.
- Protected routes and role-based access control.
- Input validation using Zod.
- API rate limiting and security headers.
- Secure session and cookie configuration.

### 4. Site-Visit Booking
- Schedule property viewing appointments.
- Check available appointment slots.
- Prevent conflicting appointments.
- Manage upcoming and previous appointments.
- Update appointment statuses.
- Email-based appointment notifications.
- Buyer and seller appointment management.

### 5. User Dashboards
- Personalized buyer dashboard.
- Seller property management dashboard.
- Agent dashboard.
- Administrative dashboard.
- Recently viewed properties.
- Saved properties and favorites.
- Appointment management.
- Profile and password management.
- Role-specific platform access.

### 6. Property Comparison & Favorites
- Save properties to favorites.
- Add and remove favorite listings.
- Compare up to three properties side by side.
- Review important property specifications.
- Compare property prices and amenities.
- Access recently viewed listings.

### 7. Interactive Maps
- Explore property locations.
- Interactive map integration using Leaflet.
- OpenStreetMap-based mapping.
- Location-oriented property discovery.
- Property location visualization.

### 8. AI Property Hub (Optional)
- Natural-language property search.
- AI-assisted property discovery.
- Intelligent property matching.
- Property search using user preferences.
- Budget-based property recommendations.
- Optional external property discovery using Firecrawl.
- Gemini API integration.
- Feature-flag-controlled AI functionality.

The core marketplace is designed to work independently of the optional AI module.

### 9. Property Price Intelligence
- Average property price by locality.
- Average price per square foot.
- Locality-wise property price comparison.
- Property price trend visualizations.
- Residential and commercial property analysis.
- Budget-based property insights.
- Interactive charts using Recharts.

### 10. Advanced Map-Based Discovery
- Interactive property map with price markers.
- Map and property listing split view.
- Search within visible map boundaries.
- Nearby schools and hospitals.
- Nearby railway and metro stations.
- Location-based property filtering.

### 11. Home Loan EMI Calculator
- Property price and down payment inputs.
- Loan amount calculation.
- Adjustable interest rate and loan tenure.
- Monthly EMI calculation.
- Total interest and repayment breakdown.
- Principal versus interest visualization.

### 12. Real-Time Buyer–Seller Messaging
- One-to-one buyer and seller conversations.
- Property-specific messaging.
- Real-time communication using Socket.io.
- Persistent message history.
- Read and unread message indicators.
- Conversation management.
- Authenticated socket connections.

### 13. Property Verification System
- Property verification requests.
- Supporting document uploads.
- Administrator review and approval.
- Verification status tracking.
- Rejection reasons.
- Verified property badges.
- Verification history.

Nivaas verification represents internal platform verification and does not imply government or RERA certification.

### 14. Saved Searches & Notifications
- Save property searches and filters.
- Manage saved searches.
- Alerts for newly listed matching properties.
- Email notifications.
- Appointment notifications.
- New message notifications.
- Property verification updates.
- Centralized notification history.
- Read and unread notification management.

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
| Email Services | Nodemailer, SMTP, Brevo |
| Maps | Leaflet, OpenStreetMap |
| Charts | Recharts |
| Real-Time Communication | Socket.io (planned integration) |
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
           |                   REST APIs
           |                       |
           |              +--------+--------+
           |              |        |        |
           |         Controllers Middleware Services
           |                       |
           +-----------------------+
                       |
                  MONGODB ATLAS
                       |
             +---------+----------+
             |         |          |
           Users   Properties  Appointments
                       |
                EXTERNAL SERVICES
                       |
          +------------+------------+
          |            |            |
        ImageKit      Brevo      AI Services
          |            |            |
     Property Images Email Delivery Gemini / Firecrawl
```

### Project Structure

```text
NIVAAS/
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

## Database Models

| Model | Responsibility |
|---|---|
| User | User accounts, profiles and roles |
| Property | Property listings and specifications |
| Appointment | Property viewing appointments |
| Favorite | User-saved properties |
| RecentlyViewed | Recently viewed property history |
| Report | User-submitted reports |
| PublicInquiry | Public enquiries |
| Message | Persistent messaging (planned) |
| Conversation | Buyer-seller conversations (planned) |
| Notification | User notifications (planned) |
| SavedSearch | Saved property filters (planned) |
| Verification | Property verification records (planned) |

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
EMAIL_FROM=your_verified_sender_email

# IMAGEKIT
IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint

# AI CONFIGURATION
ENABLE_AI_HUB=false
GEMINI_API_KEY=
FIRECRAWL_API_KEY=
```

Use the actual variable names defined in the backend `.env.example` file if they differ.

### 5. Frontend Configuration

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Nivaas
VITE_ENABLE_AI_HUB=false
```

### 6. Seed Demo Data

Run the database seed script if the configured seed command exists:

```bash
npm --prefix server run seed
```

This populates the database with sample users and property data.

### 7. Start the Application

Run the backend and frontend in separate terminals.

**Terminal 1 — Backend**

```bash
npm run dev:server
```

**Terminal 2 — Frontend**

```bash
npm run dev:client
```

Use the actual scripts defined in the root `package.json` if these commands differ.

### 8. Access the Application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173/ |
| Backend Health | http://localhost:5000/api/health |
| Featured Properties | http://localhost:5000/api/properties/home-feed |

---

## Demo Credentials

The following accounts are created through the database seed script.

**Demo Password:** `Nivaas@123`

| Role | Email |
|---|---|
| Administrator | admin@nivaas.in |
| Agent | agent@nivaas.in |
| Seller | seller@nivaas.in |
| Buyer | buyer@nivaas.in |

These credentials are intended for local development and demonstration purposes only. Do not use these accounts or passwords in production.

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

Refer to the actual route definitions before treating these endpoint examples as a complete API contract.

---

## Testing & Verification

Nivaas uses Vitest, React Testing Library and Supertest.

Run the configured commands from the project root:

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

The following checks were previously performed during local development:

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

---

## Production Deployment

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

6. Add the required production environment variables.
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

- Real-time buyer-agent messaging.
- Advanced property recommendation engine.
- Verified seller and agent profiles.
- Property price trend analytics.
- Locality insights and neighborhood scores.
- Saved search notifications.
- Advanced map-based property discovery.
- Home loan EMI calculator.
- Property verification workflow.
- Centralized notification system.
- Automated end-to-end testing.
- CI/CD integration.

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
