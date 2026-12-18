# 🏡 Nivaas — Real Estate Marketplace

### Discover Properties. Make Informed Decisions. Find Your Nivaas.

Nivaas is a full-stack Indian real estate marketplace designed to connect property buyers, sellers, owners and real estate agents through a unified digital platform.

Built with **React, TypeScript, Node.js, Express and MongoDB**, Nivaas brings together property discovery, advanced search, listing management, appointment scheduling, interactive maps, role-based dashboards and intelligent property insights.

The platform aims to simplify the property discovery journey through a secure, responsive and data-driven experience.

<p align="center">
  <a href="https://github.com/siddharod/Nivaas-Real-Estate">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub Repository"/>
  </a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB"/>
</p>

---

## 📸 Platform Preview

> Add actual application screenshots here after completing the UI improvements.

| Homepage | Property Discovery |
|---|---|
| Add homepage screenshot | Add property listing screenshot |

| Property Details | User Dashboard |
|---|---|
| Add property details screenshot | Add dashboard screenshot |

| Admin Dashboard | AI Property Hub |
|---|---|
| Add admin screenshot | Add AI Hub screenshot |

**Live Demo:** [Coming Soon]

**GitHub Repository:** [Nivaas-Real-Estate](https://github.com/siddharod/Nivaas-Real-Estate)

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Core Features](#-core-features)
- [Advanced Features](#-advanced-platform-capabilities)
- [User Roles](#-user-roles)
- [Technology Stack](#️-technology-stack)
- [System Architecture](#️-system-architecture)
- [Project Structure](#-project-structure)
- [Database Design](#️-database-design)
- [API Architecture](#-api-architecture)
- [Getting Started](#-getting-started)
- [Environment Configuration](#-environment-configuration)
- [Running the Application](#-running-the-application)
- [Demo Accounts](#-demo-accounts)
- [Security](#-security)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [Author](#-author)

---

## 🌟 Overview

Finding the right property involves more than browsing listings. Buyers need reliable property information, location insights, price comparisons and convenient ways to communicate with sellers.

Nivaas addresses these requirements through a centralized real estate marketplace.

The application follows a decoupled client-server architecture, with a React frontend communicating with a RESTful Express backend and MongoDB database.

### What makes Nivaas different?

- **Complete marketplace experience:** Separate workflows for buyers, sellers, agents and administrators.
- **Intelligent property discovery:** Advanced search, filters and property recommendations.
- **Location intelligence:** Interactive maps and geographical property exploration.
- **Data-driven decisions:** Property price insights and financial calculations.
- **Secure operations:** Authentication, authorization, ownership checks and input validation.
- **Scalable architecture:** Modular frontend, backend services and database models.

---

## ✨ Core Features

### 1. 🔐 Authentication & User Management

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- HTTP-only cookie-based token storage.
- Password reset through email.
- Protected routes.
- Role-based access control.
- User profile management.
- Session and authentication handling.

### 2. 🏠 Property Discovery & Listings

- Browse residential and commercial properties.
- Detailed property information.
- Property image galleries.
- Property categories and amenities.
- Location-based discovery.
- Property status management.
- Property listing creation.
- Edit and delete property listings.
- Listing ownership validation.
- RERA-related property information.

### 3. 🔎 Advanced Search & Filtering

- Search properties by location.
- Filter by minimum and maximum price.
- Filter by property type.
- Filter by listing category.
- Filter using available property attributes.
- Sort property results.
- Backend-driven search and filtering.
- Pagination for property listings.

### 4. ☁️ Cloud Image Management

- Image uploads through Multer.
- Cloud-based image storage using ImageKit.
- Multiple property images.
- Optimized image delivery.
- Secure upload handling.
- Image validation and error handling.

### 5. 📅 Property Viewing Appointments

- Schedule property visits.
- Select available appointment slots.
- View appointment history.
- Manage booking status.
- Buyer and seller appointment workflows.
- Appointment confirmation and cancellation.
- Conflict prevention for overlapping bookings.
- Email notifications for appointment events.

### 6. ❤️ Favorites & Recently Viewed

- Save favorite properties.
- Remove properties from favorites.
- Access saved properties from the dashboard.
- Track recently viewed properties.
- Quickly revisit previously explored listings.

### 7. ⚖️ Property Comparison

- Compare multiple properties.
- Compare property prices.
- Compare locations and specifications.
- Compare amenities and features.
- View important property information together.
- Support comparison of up to three properties.

### 8. 🗺️ Interactive Maps

- Leaflet-based interactive maps.
- OpenStreetMap integration.
- Property location visualization.
- Location-based exploration.
- Map-based property discovery.

### 9. 📊 Role-Based Dashboards

**Buyer Dashboard**
- Manage favorite properties.
- View recently viewed properties.
- Track scheduled appointments.
- Manage personal information.
- Access property comparisons.

**Seller Dashboard**
- Manage property listings.
- Create and update properties.
- Manage property images.
- View appointment requests.
- Track listing status.

**Agent Dashboard**
- Manage assigned or owned listings according to permissions.
- Manage property enquiries.
- Track viewing appointments.
- Access relevant listing information.

**Admin Dashboard**
- Manage users.
- Manage property listings.
- Review reports.
- Monitor platform activity.
- Manage administrative operations.

### 10. 🤖 AI Property Hub

An optional AI-powered property discovery module designed to make property search more intuitive.

Planned capabilities and integrations include:

- Natural-language property search.
- AI-powered property matching.
- Property ranking and recommendations.
- Budget-aware discovery.
- AI-generated property insights.
- External property research using Firecrawl.
- AI processing through Gemini.

AI features are configurable and can be disabled independently of the core marketplace.

---

## 🚀 Advanced Platform Capabilities

The following features form the advanced Nivaas development roadmap. Mark each feature as available only after its implementation and testing are complete.

### 1. 📈 Property Price Intelligence

- Average property price by locality.
- Average price per square foot.
- Locality-wise price comparison.
- Property price trend visualizations.
- Residential and commercial comparisons.
- Budget-based analysis.
- Interactive charts using Recharts.
- Data coverage and sample-size indicators.

### 2. 📍 Advanced Map-Based Discovery

- Map and listing split-screen interface.
- Price-based map markers.
- Search within visible map boundaries.
- Nearby schools and hospitals.
- Nearby transport facilities.
- Location-based filtering.
- Interactive property previews.

### 3. 🏦 Home Loan EMI Calculator

- Property price input.
- Down payment calculation.
- Loan amount.
- Interest rate.
- Loan tenure.
- Monthly EMI calculation.
- Total interest payable.
- Total repayment amount.
- Principal versus interest visualization.

### 4. 💬 Real-Time Buyer–Seller Messaging

- One-to-one messaging.
- Property-specific conversations.
- Real-time communication using Socket.io.
- Persistent message history.
- Read status.
- Unread message indicators.
- Conversation management.
- Authenticated socket connections.

### 5. 🛡️ Property Verification System

- Property verification requests.
- Supporting document uploads.
- Admin review workflow.
- Approval and rejection process.
- Verification status tracking.
- Verified property badges.
- Verification history.

Nivaas internal verification is distinct from official government or RERA certification.

### 6. 🔔 Saved Searches & Smart Alerts

- Save customized property searches.
- Manage saved filters.
- Receive alerts for matching properties.
- Email notifications.
- Notification preferences.
- Duplicate notification prevention.

### 7. 🔔 Centralized Notification Center

- Appointment notifications.
- New message notifications.
- Property verification updates.
- Matching property alerts.
- Favorite property updates.
- Read and unread states.
- Notification history.
- Notification preferences.

---

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| Buyer | Discover, compare and save properties; schedule visits |
| Seller | Create and manage property listings; handle appointments |
| Agent | Manage property listings and buyer interactions |
| Admin | Manage users, listings, reports and platform operations |

Each role is protected by backend authorization and role-specific access controls.

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | Component-based UI |
| TypeScript | Static typing |
| Vite | Development and build tooling |
| Tailwind CSS | Styling and responsive layouts |
| React Router | Client-side navigation |
| Axios | HTTP communication |
| React Hook Form | Form management |
| Zod | Schema validation |
| Lucide React | Icons |
| Recharts | Data visualization |
| Leaflet | Interactive maps |
| OpenStreetMap | Map data |
| Vitest | Frontend testing |
| React Testing Library | Component testing |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| TypeScript | Type-safe backend |
| MongoDB | NoSQL database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Nodemailer | Transactional email |
| Multer | File upload handling |
| ImageKit | Cloud image management |
| Helmet | HTTP security headers |
| express-rate-limit | Request rate limiting |
| Zod | Request validation |
| Vitest | Backend testing |
| Supertest | API testing |

### External Services

| Service | Purpose |
|---|---|
| MongoDB Atlas | Cloud database |
| ImageKit | Property image storage and delivery |
| Brevo SMTP | Transactional emails |
| Gemini API | Optional AI functionality |
| Firecrawl | Optional external property research |
| OpenStreetMap | Geographic map data |
| Vercel | Frontend hosting |
| Render | Backend hosting |

---

## 🏗️ System Architecture

Nivaas follows a decoupled three-layer architecture.

```mermaid
flowchart TB
    U[Users: Buyer / Seller / Agent / Admin]

    subgraph Client["Frontend Layer"]
        R[React 19 + TypeScript]
        V[Vite + Tailwind CSS]
        UI[Pages, Components & Dashboards]
    end

    subgraph Server["Backend Layer"]
        API[Express REST API]
        AUTH[JWT Authentication & RBAC]
        SERVICES[Business Logic & Services]
        VALIDATION[Zod Validation]
    end

    subgraph Data["Data Layer"]
        DB[(MongoDB Atlas)]
        IMG[ImageKit]
        MAIL[Brevo SMTP]
    end

    AI[Optional AI Services]
    MAP[Leaflet + OpenStreetMap]

    U --> R
    R --> V
    V --> UI
    UI --> API
    API --> AUTH
    AUTH --> VALIDATION
    VALIDATION --> SERVICES
    SERVICES --> DB
    SERVICES --> IMG
    SERVICES --> MAIL
    SERVICES --> AI
    UI --> MAP
```

### Architecture Principles

- Separation of frontend and backend responsibilities.
- Modular API architecture.
- Reusable frontend components.
- Service-based backend business logic.
- Centralized validation and error handling.
- Secure database access.
- Role-based authorization.
- Environment-based configuration.

---

## 📂 Project Structure

The project follows a separate client-server architecture.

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
│   │   ├── utils/
│   │   └── ...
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
│   │   ├── scripts/
│   │   └── ...
│   ├── .env.example
│   └── package.json
│
├── render.yaml
├── README.md
└── .gitignore
```

*Note: This is a conceptual overview. Refer to the actual repository for the complete directory structure.*

---

## 🗄️ Database Design

Nivaas uses MongoDB with Mongoose schemas.

### Core Models

| Model | Responsibility |
|---|---|
| User | User accounts, profiles and roles |
| Property | Property listings and specifications |
| Appointment | Property viewing bookings |
| Favorite | User-saved properties |
| RecentlyViewed | Property browsing history |
| Report | User-submitted reports |
| PublicInquiry | Public enquiries |

### Planned Model Extensions

| Model | Responsibility |
|---|---|
| Message | Persistent chat messages |
| Conversation | Buyer-seller conversations |
| Notification | User notifications |
| SavedSearch | Saved property filters |
| Verification | Property verification workflow |

Additional models should be introduced only when the corresponding feature is implemented.

---

## 🔌 API Architecture

Nivaas uses a RESTful API structure.

| API Prefix | Responsibility |
|---|---|
| `/api/auth` | Registration, login and authentication |
| `/api/users` | User profiles and account operations |
| `/api/properties` | Property discovery and listing management |
| `/api/appointments` | Property viewing appointments |
| `/api/favorites` | Favorite property management |
| `/api/compare` | Property comparison |
| `/api/admin` | Administrative operations |
| `/api/ai` | Optional AI-powered functionality |
| `/api/public` | Public-facing operations |

### API Design Principles

- RESTful resource-oriented endpoints.
- JSON request and response formats.
- HTTP status codes.
- Centralized error handling.
- Request validation using Zod.
- Authentication middleware.
- Role-based authorization.
- Pagination and filtering.

For detailed endpoint documentation, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) when available.

---

## 💻 Getting Started

Follow these instructions to run Nivaas locally.

### Prerequisites

Install the following:

- Node.js (LTS version)
- npm
- Git
- MongoDB Atlas account or local MongoDB instance
- ImageKit account for image uploads
- Brevo account for email functionality

### 1. Clone the Repository

```bash
git clone https://github.com/siddharod/Nivaas-Real-Estate.git
```

```bash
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
cd Nivaas-Real-Estate/client
npm install
```

### 4. Configure Environment Variables

Create the backend and frontend environment files using the examples provided in their respective directories.

```bash
# Backend
cd server
cp .env.example .env
```

```bash
# Frontend
cd client
cp .env.example .env
```

On Windows, you can manually copy `.env.example` and rename the copy to `.env`.

Add your configuration values before starting the application.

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

Open the local frontend URL displayed by Vite, normally:

```text
http://localhost:5173
```

The backend API normally runs at:

```text
http://localhost:5000
```

Check the actual port values in your environment configuration.

---

## 🔑 Environment Configuration

### Backend Environment Variables

Create `server/.env`.

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_strong_random_secret
JWT_EXPIRES_IN=7d
COOKIE_NAME=nivaas_token

CLIENT_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173

IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint

SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_brevo_smtp_login
SMTP_PASS=your_brevo_smtp_password
EMAIL_FROM=your_verified_sender_email

GEMINI_API_KEY=your_gemini_api_key
FIRECRAWL_API_KEY=your_firecrawl_api_key
```

### Frontend Environment Variables

Create `client/.env`.

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Nivaas
VITE_ENABLE_AI_HUB=false
```

### Environment Variable Notes

- `MONGODB_URI`: MongoDB connection string.
- `JWT_SECRET`: Strong, randomly generated server-side secret.
- `JWT_EXPIRES_IN`: Authentication token lifetime.
- `COOKIE_NAME`: Name of the authentication cookie.
- `CLIENT_URL`: Frontend origin.
- `CORS_ORIGINS`: Allowed frontend origins.
- `IMAGEKIT_*`: ImageKit configuration.
- `SMTP_*`: Brevo SMTP configuration.
- `GEMINI_API_KEY`: Optional Gemini integration.
- `FIRECRAWL_API_KEY`: Optional Firecrawl integration.
- `VITE_API_URL`: Backend API base URL.
- `VITE_ENABLE_AI_HUB`: Controls optional frontend AI functionality.

**Security:** Never expose private API keys, database credentials, JWT secrets or SMTP passwords through frontend environment variables. Never commit `.env` files.

---

## 🧪 Testing

Nivaas uses Vitest, React Testing Library and Supertest.

### Recommended Testing Coverage

**Authentication**
- Registration and login.
- Password hashing.
- Protected routes.
- Role-based access.
- Password reset.

**Property Management**
- Create property.
- Update property.
- Delete property.
- Ownership validation.
- Search and filtering.
- Image upload validation.

**Appointments**
- Booking creation.
- Appointment cancellation.
- Status updates.
- Booking conflict prevention.

**Frontend**
- Component rendering.
- Form validation.
- Search functionality.
- Dashboard interactions.
- Loading and error states.

### Running Tests

Run the scripts configured in the respective `package.json` files.

Typical commands, if configured:

```bash
npm run test
npm run typecheck
npm run build
```

Refer to the individual package scripts for the exact supported commands.

---

## 🚀 Deployment

The planned deployment architecture uses:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Image Storage | ImageKit |
| Email | Brevo SMTP |
| Maps | OpenStreetMap |

### Deployment Checklist

- [ ] Configure MongoDB Atlas.
- [ ] Configure production environment variables.
- [ ] Deploy backend to Render.
- [ ] Deploy frontend to Vercel.
- [ ] Configure production CORS origins.
- [ ] Configure secure production cookies.
- [ ] Configure ImageKit.
- [ ] Configure Brevo SMTP.
- [ ] Verify backend health endpoint.
- [ ] Verify frontend API communication.
- [ ] Test authentication in production.
- [ ] Test property image uploads.
- [ ] Test appointment booking.
- [ ] Verify SPA routing.
- [ ] Test responsive layouts.

Live deployment links will be added once deployment and production testing are complete.

---

## 🔒 Security

Security is an important part of Nivaas.

The application incorporates or is designed around:

- Password hashing using bcrypt.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Role-based access control.
- Protected API routes.
- Property ownership validation.
- Request validation using Zod.
- HTTP security headers using Helmet.
- Rate limiting.
- Secure environment variable management.
- File upload validation.
- Controlled CORS configuration.

Security measures should be tested before production deployment.

---

## 🗺️ Development Roadmap

| Feature | Status |
|---|---|
| Authentication and authorization | Existing core |
| Property listing management | Existing core |
| Advanced search and filtering | Existing core |
| Cloud image uploads | Existing core |
| Appointment booking | Existing core |
| Buyer, seller, agent and admin dashboards | Existing core |
| Favorites and recently viewed | Existing core |
| Property comparison | Existing core |
| Interactive maps | Existing core |
| AI Property Hub | Optional / verify integration |
| Property price intelligence | Planned enhancement |
| Advanced map discovery | Planned enhancement |
| Home loan EMI calculator | Planned enhancement |
| Real-time messaging | Planned enhancement |
| Property verification workflow | Planned enhancement |
| Saved searches and smart alerts | Planned enhancement |
| Centralized notification center | Planned enhancement |
| Automated end-to-end testing | Planned enhancement |
| CI/CD pipeline | Planned enhancement |

---

## 🤝 Contributing

Contributions, suggestions and improvements are welcome.

To contribute:

1. Fork the repository.
2. Create a new feature branch.

```bash
git checkout -b feature/your-feature-name
```

3. Implement your changes.
4. Test your implementation.
5. Commit your changes.

```bash
git add .
git commit -m "feat: describe your changes"
```

6. Push your branch.

```bash
git push origin feature/your-feature-name
```

7. Open a Pull Request.

Please keep contributions modular, tested and consistent with the existing project architecture.

---

## 👨‍💻 Author

**Siddh Nirav Dharod**

Third Year Computer Engineering Student

Shah & Anchor Kutchhi Engineering College

- GitHub: [@siddharod](https://github.com/siddharod)
- LinkedIn: [Siddh Dharod](https://linkedin.com/in/siddh-dharod-8a8aa938)

---

## 📄 License

Choose and add the appropriate open-source license before publishing a license claim. See the repository's `LICENSE` file once it has been created.

---

<p align="center">
  <strong>Nivaas — Making Property Discovery Smarter.</strong>
  <br/>
  Built with React, TypeScript, Node.js and MongoDB.
  <br/><br/>
  ⭐ If you find this project interesting, consider starring the repository.
</p>
