# Nivaas — Real Estate Marketplace

**A Full-Stack Indian Real Estate Platform Built with React, TypeScript, Node.js and MongoDB.**

Nivaas is a modern real estate marketplace that connects property buyers, sellers and agents through a unified platform. It simplifies property discovery, listing management and property viewing appointments through an intuitive interface, secure authentication and scalable backend architecture.

The platform combines advanced property search, interactive maps, role-based dashboards, property comparison and AI-powered discovery capabilities to create a comprehensive real estate experience.

<p align="center">
  <a href="https://github.com/siddharod/Nivaas-Real-Estate">
    <img src="https://img.shields.io/badge/Repository-Nivaas-181717?style=flat-square&logo=github" alt="GitHub Repository"/>
  </a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB"/>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#technology-stack">Tech Stack</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#installation">Installation</a> •
  <a href="#api-overview">API</a> •
  <a href="#roadmap">Roadmap</a>
</p>

---

## Overview

Finding the right property requires more than browsing listings. Buyers need accurate property information, location insights, price comparisons and convenient communication with sellers.

Nivaas brings these capabilities together in one platform.

The application follows a decoupled client-server architecture, using React and TypeScript for the frontend, Express and Node.js for backend services, and MongoDB for persistent data storage.

### Key Highlights

- Full-stack real estate marketplace.
- Separate buyer, seller, agent and administrator experiences.
- Advanced property discovery and filtering.
- Secure authentication and role-based authorization.
- Cloud-based property image management.
- Property viewing appointment management.
- Interactive maps using Leaflet and OpenStreetMap.
- Favorites, recently viewed properties and comparison.
- Optional AI-powered property discovery.
- Modular and maintainable application architecture.

---

## Screenshots

*Application screenshots will be added here.*

| Homepage | Property Discovery |
|:---:|:---:|
| ![Homepage](docs/screenshots/homepage.png) | ![Property Discovery](docs/screenshots/property-discovery.png) |

| Property Details | User Dashboard |
|:---:|:---:|
| ![Property Details](docs/screenshots/property-details.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Admin Dashboard | AI Property Hub |
|:---:|:---:|
| ![Admin Dashboard](docs/screenshots/admin-dashboard.png) | ![AI Property Hub](docs/screenshots/ai-property-hub.png) |

---

## Features

### 1. Authentication and User Management

- User registration and login.
- JWT-based authentication.
- Secure password hashing using bcrypt.
- HTTP-only cookie-based authentication.
- Password reset through email.
- Protected application routes.
- Role-based access control.
- User profile management.

### 2. Property Management

- Create, view, update and delete property listings.
- Support for residential and commercial properties.
- Detailed property information and specifications.
- Multiple property image uploads.
- Cloud-based image storage using ImageKit.
- Property ownership validation.
- Property listing status management.
- RERA-related property information.

### 3. Property Discovery and Search

- Browse available property listings.
- Search by location.
- Filter by property type and price range.
- Advanced backend-driven filtering.
- Property sorting and pagination.
- Detailed property pages.
- Property image galleries.

### 4. Property Viewing Appointments

- Schedule property visits.
- Manage appointment requests.
- View appointment history.
- Appointment status management.
- Booking conflict prevention.
- Email notifications for appointment events.

### 5. Buyer and Seller Dashboards

**Buyer**
- Manage favorite properties.
- View recently visited properties.
- Track property viewing appointments.
- Compare shortlisted properties.
- Manage account information.

**Seller**
- Create and manage listings.
- Update property information.
- Manage property images.
- Handle viewing requests.
- Monitor listing activity.

**Agent**
- Manage property listings.
- Handle buyer enquiries.
- Manage viewing appointments.
- Access relevant listing information.

**Administrator**
- Manage platform users.
- Manage property listings.
- Review reported content.
- Access administrative operations.

### 6. Favorites and Property Comparison

- Save and remove favorite properties.
- Maintain recently viewed property history.
- Compare up to three properties.
- Compare prices, specifications, locations and amenities.
- Access shortlisted properties from the user dashboard.

### 7. Interactive Maps

- Leaflet-based map integration.
- OpenStreetMap support.
- Property location visualization.
- Location-oriented property exploration.

### 8. AI Property Hub

An optional AI-powered module designed to improve property discovery.

Planned and configurable capabilities include:

- Natural-language property search.
- AI-powered property matching.
- Property recommendations.
- Budget-aware discovery.
- AI-generated property insights.
- Gemini API integration.
- Firecrawl integration for external research.

AI functionality is configurable independently of the core marketplace.

---

## Advanced Platform Roadmap

The following enhancements are planned to extend Nivaas beyond traditional property listing functionality.

| Feature | Description |
|---|---|
| Property Price Intelligence | Locality-wise price analysis, price-per-square-foot insights and historical trends based on available data. |
| Advanced Map Discovery | Map and listing split view, price markers, boundary-based search and nearby amenities. |
| Home Loan EMI Calculator | Calculate monthly EMI, total interest and repayment estimates. |
| Real-Time Messaging | Buyer-seller communication using Socket.io with persistent conversations. |
| Property Verification | Document submission, administrator review and internal verification badges. |
| Saved Searches | Save search filters and receive alerts for matching properties. |
| Notification Center | Centralized appointment, messaging and listing notifications. |
| Automated E2E Testing | Complete browser-based testing of important user journeys. |
| CI/CD Pipeline | Automated validation, testing and production build checks using GitHub Actions. |

*Roadmap items should be marked as completed only after implementation and testing.*

---

## Technology Stack

### Frontend

| Technology | Usage |
|---|---|
| React 19 | User interface development |
| TypeScript | Type safety |
| Vite | Development and build tooling |
| Tailwind CSS | Styling and responsive design |
| React Router | Client-side routing |
| Axios | API communication |
| React Hook Form | Form management |
| Zod | Schema validation |
| Lucide React | Icons |
| Recharts | Data visualization |
| Leaflet | Interactive maps |
| OpenStreetMap | Geographic data |
| Vitest | Testing |
| React Testing Library | Component testing |

### Backend

| Technology | Usage |
|---|---|
| Node.js | Server-side runtime |
| Express.js | REST API development |
| TypeScript | Type-safe backend |
| MongoDB Atlas | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Nodemailer | Email delivery |
| Multer | File uploads |
| ImageKit | Cloud image storage |
| Helmet | HTTP security headers |
| express-rate-limit | API rate limiting |
| Zod | Request validation |
| Vitest | Backend testing |
| Supertest | API testing |

### External Services

| Service | Purpose |
|---|---|
| MongoDB Atlas | Database hosting |
| ImageKit | Property image storage |
| Brevo | Transactional email |
| Gemini | Optional AI functionality |
| Firecrawl | Optional external research |
| OpenStreetMap | Map data |
| Vercel | Frontend deployment |
| Render | Backend deployment |

---

## Architecture

Nivaas uses a decoupled three-layer architecture.

```mermaid
flowchart TB
    U[Buyers / Sellers / Agents / Admins]

    subgraph Frontend
        A[React + TypeScript]
        B[Pages and Components]
        C[API Services]
        A --> B --> C
    end

    subgraph Backend
        D[Express REST API]
        E[Authentication and RBAC]
        F[Controllers]
        G[Business Logic Services]
        H[Zod Validation]
        D --> E
        E --> H
        H --> F
        F --> G
    end

    subgraph Data and Integrations
        I[(MongoDB Atlas)]
        J[ImageKit]
        K[Brevo SMTP]
        L[Gemini / Firecrawl]
        M[OpenStreetMap]
    end

    U --> A
    C --> D
    G --> I
    G --> J
    G --> K
    G --> L
    B --> M
```

### Architecture Principles

- Separation of frontend and backend.
- RESTful API communication.
- Modular and reusable components.
- Service-oriented backend logic.
- Centralized validation and error handling.
- Role-based access control.
- Environment-based configuration.
- Maintainable TypeScript codebase.

---

## Project Structure

```text
Nivaas-Real-Estate/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── contexts/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── templates/
│   │   └── scripts/
│   ├── .env.example
│   └── package.json
│
├── render.yaml
├── README.md
└── .gitignore
```

*The structure above is an architectural overview; refer to the repository for the complete implementation.*

---

## Database Design

Nivaas uses MongoDB with Mongoose for schema definition and data management.

| Collection / Model | Responsibility |
|---|---|
| User | User accounts, profiles and roles |
| Property | Property listings and specifications |
| Appointment | Property viewing appointments |
| Favorite | Saved properties |
| RecentlyViewed | Browsing history |
| Report | User-submitted reports |
| PublicInquiry | Public enquiries |

Additional collections may be introduced as advanced platform features are implemented.

---

## API Overview

The backend exposes RESTful API modules organized by resource and functionality.

| Endpoint Prefix | Description |
|---|---|
| `/api/auth` | Authentication and account access |
| `/api/users` | User profiles and management |
| `/api/properties` | Property discovery and listing operations |
| `/api/appointments` | Property viewing appointments |
| `/api/favorites` | Favorite property operations |
| `/api/compare` | Property comparison |
| `/api/admin` | Administrative operations |
| `/api/ai` | AI-powered functionality |
| `/api/public` | Public-facing operations |

API requests use JSON, validation middleware and centralized error handling.

Detailed endpoint documentation can be maintained in `API_DOCUMENTATION.md`.

---

## Installation

### Prerequisites

- Node.js (LTS)
- npm
- Git
- MongoDB Atlas account or local MongoDB instance
- ImageKit account
- Brevo account for email functionality

### 1. Clone the Repository

```bash
git clone https://github.com/siddharod/Nivaas-Real-Estate.git

cd Nivaas-Real-Estate
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 4. Configure Environment Variables

Create local environment files from the provided examples.

Backend:

```bash
cd server
cp .env.example .env
```

Frontend:

```bash
cd client
cp .env.example .env
```

On Windows, copy the example files manually if `cp` is unavailable.

Add your own credentials and configuration values.

### 5. Start the Backend

```bash
cd server
npm run dev
```

### 6. Start the Frontend

```bash
cd client
npm run dev
```

The frontend normally runs at:

`http://localhost:5173`

The backend normally runs at:

`http://localhost:5000`

Check the configured port if your local setup differs.

---

## Environment Variables

### Backend — `server/.env`

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_strong_random_secret
JWT_EXPIRES_IN=7d
COOKIE_NAME=nivaas_token

CLIENT_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173

IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=your_url_endpoint

SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_login
SMTP_PASS=your_smtp_password
EMAIL_FROM=your_verified_sender_email

GEMINI_API_KEY=your_gemini_api_key
FIRECRAWL_API_KEY=your_firecrawl_api_key
```

### Frontend — `client/.env`

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Nivaas
VITE_ENABLE_AI_HUB=false
```

### Configuration Notes

- MongoDB URI connects the application to the database.
- JWT secret must be a strong random value and remain server-side.
- ImageKit credentials enable cloud image uploads.
- Brevo SMTP credentials enable transactional email.
- Gemini and Firecrawl credentials are optional AI integrations.
- Frontend environment variables prefixed with `VITE_` are exposed to the browser.

**Never commit `.env` files or expose private credentials in frontend code.**

---

## Security

Security is an important part of the Nivaas architecture.

The application uses or is designed to support:

- bcrypt password hashing.
- JWT authentication.
- HTTP-only cookies.
- Role-based access control.
- Protected API endpoints.
- Property ownership validation.
- Zod request validation.
- Helmet security headers.
- API rate limiting.
- Controlled CORS configuration.
- Secure environment variable management.
- File upload validation.

Production security settings should be verified before deployment.

---

## Testing

The project uses Vitest, React Testing Library and Supertest.

Recommended test coverage includes:

| Area | Test Cases |
|---|---|
| Authentication | Registration, login and protected routes |
| Authorization | Role permissions and ownership checks |
| Properties | CRUD, search and filtering |
| Appointments | Booking and conflict prevention |
| Favorites | Add and remove properties |
| Validation | Invalid request handling |
| Frontend | Component rendering and form behavior |
| Integration | API and database interactions |

Run the scripts configured in the respective package files:

```bash
npm run test
npm run typecheck
npm run build
```

Run these commands from the relevant `client` or `server` directory, provided the corresponding scripts exist.

---

## Deployment

The planned production architecture is:

| Layer | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Image Storage | ImageKit |
| Email Service | Brevo SMTP |

Before deployment:

1. Configure production environment variables.
2. Configure MongoDB Atlas network access.
3. Deploy the backend.
4. Configure frontend API URL.
5. Configure production CORS origins.
6. Enable secure production cookies.
7. Deploy the frontend.
8. Verify authentication and API communication.
9. Test image uploads and email delivery.
10. Verify the complete application on mobile and desktop.

**Live Application:** Coming Soon

---

## Roadmap

- [x] Full-stack client-server architecture
- [x] User authentication and authorization
- [x] Property listing management
- [x] Advanced property search
- [x] Cloud image uploads
- [x] Property viewing appointments
- [x] Role-based dashboards
- [x] Favorites and recently viewed properties
- [x] Property comparison
- [x] Interactive maps
- [ ] Property price intelligence
- [ ] Advanced map-based discovery
- [ ] Home loan EMI calculator
- [ ] Real-time buyer-seller messaging
- [ ] Property verification workflow
- [ ] Saved searches and smart alerts
- [ ] Centralized notification center
- [ ] Automated end-to-end testing
- [ ] CI/CD pipeline

*The checked items represent the existing core feature set described by the project. Verify their implementation before publishing this checklist.*

---

## Author

**Siddh Nirav Dharod**

Computer Engineering Student  
Shah & Anchor Kutchhi Engineering College

- GitHub: [@siddharod](https://github.com/siddharod)
- LinkedIn: [Siddh Dharod](https://linkedin.com/in/siddh-dharod-8a8aa938)

---

## License

License information will be provided in the repository's `LICENSE` file once the project license has been selected.

---

<p align="center">
  <strong>Nivaas — Discover Better. Choose Smarter. Live Better.</strong>
</p>

<p align="center">
  Built with React, TypeScript, Node.js and MongoDB.
</p>
