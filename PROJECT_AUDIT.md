# Nivaas — Complete Codebase & Security Audit (`PROJECT_AUDIT.md`)

**Audit Date**: December 18, 2026  
**Scope**: Full-stack inspection of `client/` (React 19 + TypeScript + Vite + Tailwind) and `server/` (Node.js + Express + TypeScript + Mongoose)

---

## 1. Existing Functionality (Verified in Code)

### Backend (`server/src/`)
- **Core Express App (`app.ts`, `server.ts`)**: Configured with `helmet`, allowlisted `cors` (`credentials: true`), `cookie-parser`, `express.json({ limit: '1mb' })`, `apiRateLimiter`, `sanitizeRequest`, `/api/health`, centralized `notFoundHandler`, and `errorHandler`.
- **Database (`config/db.ts`, `models/`)**: Mongoose models for `User`, `Property`, `Appointment`, `Favorite`, `RecentlyViewed`, `Report`, `NewsletterSubscriber`, and `ContactInquiry` connected to MongoDB Atlas (`nivaas` database).
- **Authentication & Users (`/api/auth`, `/api/users`)**:
  - Registration (`buyer`, `seller`, `agent`; `admin` blocked on public signup), `bcrypt` (12 rounds), HTTP-only cookie JWT (`nivaas_token`), login, logout, `/me`.
  - Forgot/reset password using 32-byte random tokens stored as SHA-256 hashes with 30-minute expiry.
  - Profile & password updates, user dashboard summary aggregation, and recently viewed tracking.
- **Properties & ImageKit (`/api/properties`)**:
  - Home feed (`featured`, `recent`, `popularCities` aggregation), backend search/filter/sort/pagination (`city`, `locality`, `purpose`, `propertyType`, `minPrice`, `maxPrice`, `bhk`, `minCarpetArea`, `furnishing`, `amenities`, `possessionStatus`, `q`, `sort`), detail lookup by ID or slug, similar properties, my-listings, CRUD with Multer + ImageKit (max 4 images, 5 MB each), ownership checks, and listing reporting.
- **Appointments (`/api/appointments`)**:
  - Available slot lookup (`10:00`, `11:30`, `14:00`, `16:00`, `17:30`), guest and authenticated booking, conflict prevention via query check + MongoDB partial unique index, owner confirmation, requester/owner/admin cancellation, and Nodemailer email notifications.
- **Favorites, Compare & Public (`/api/favorites`, `/api/compare`, `/api/public`)**:
  - Toggle/list saved properties, compare up to 3 properties with computed highlights (`lowestPriceId`, `largestAreaId`, `bestValuePerSqFtId`), newsletter subscription, and contact inquiry persistence.
- **Admin (`/api/admin`)**:
  - Admin-only overview metrics, user role/active/verified management, property status/featured moderation, appointment oversight, and report resolution.
- **Optional AI Hub (`/api/ai`)**:
  - Feature-flagged (`ENABLE_AI_HUB`) natural language query parser (Gemini + rule-based fallback), match scoring, alternative suggestions, and optional Firecrawl web search.
- **Seed & Tests**:
  - Idempotent seed script (`src/scripts/seed.ts`) and 9 passing Vitest + Supertest backend integration tests (`auth.test.ts`, `marketplace.test.ts`).

### Frontend (`client/src/`)
- **Design System & Routing**: Warm editorial Light/Dark theme tokens (`#F8F7F4`, `#FFFFFF`, `#202321`, `#A66A45`, `#35483D`), `Fraunces` + `Plus Jakarta Sans` + `JetBrains Mono`, lazy-loaded pages, `AuthContext`, `ThemeContext`, `CompareContext`, `ToastContext`, and `ProtectedRoute`.
- **Pages**: 24 pages covering Public (`Home`, `Explore`, `PropertyDetails`, `Compare`, `About`, `Contact`, `Login`, `Register`, `ForgotPassword`, `ResetPassword`), Authenticated (`Dashboard`, `Saved`, `RecentlyViewed`, `Appointments`, `MyListings`, `CreateProperty`, `EditProperty`, `ProfileSettings`), Admin (`AdminDashboard`, `ManageUsers`, `ManageProperties`, `ManageAppointments`, `ReportedListings`), and AI (`AIPropertyHub`).
- **Tests**: 4 passing Vitest + React Testing Library component tests (`authPages.test.tsx`, `marketplace.test.tsx`).

---

## 2. Missing Functionality (Relative to Product Requirements)

1. **Property Price Intelligence Module**: No backend aggregation endpoints or frontend analytics page for locality averages, price/sq.ft comparison, historical listing trends, residential vs. commercial comparison, or budget analysis.
2. **Advanced Map Discovery**:
   - `ExplorePropertiesPage` renders a map above results rather than a true split-screen discovery layout.
   - No visible map bounds (`neLat`, `neLng`, `swLat`, `swLng`) backend query or map-move synchronization.
   - No nearby amenities lookup (schools, hospitals, metro, railway, bus stops, shopping) on property details.
3. **Home Loan EMI Calculator**: Not implemented anywhere (standalone or inside `PropertyDetailsPage`).
4. **Real-Time Buyer–Seller Messaging (Socket.IO)**: No `Conversation` or `Message` models, no Socket.IO server/client, no authenticated sockets, and no chat UI.
5. **Property Verification Workflow**: Only `User.isVerified` and `Property.reraNumber` exist; there is no seller/agent document submission workflow, admin approval/rejection queue with history, or Nivaas verification badge separate from RERA.
6. **Saved Searches & Smart Alerts**: No `SavedSearch` model, CRUD routes, alert matching engine, or duplicate-safe email/in-app alert dispatch.
7. **Centralized Notification Center**: No persistent `Notification` model, unread badge in `Navbar`, mark-as-read actions, or user notification preferences.
8. **Role-Specific Dashboards**: `UserDashboardPage` shows a single generic view instead of tailored experiences for Buyer, Seller, and Agent workflows.
9. **Repository Engineering Docs & CI**: Missing `ARCHITECTURE.md`, `API_DOCUMENTATION.md`, `CONTRIBUTING.md`, and `.github/workflows/ci.yml`.

---

## 3. Broken, Incomplete, or Inconsistent Functionality

1. **Explore Filter Sync Bug (`client/src/pages/ExplorePropertiesPage.tsx`)**:
   - Filter states initialize once from `searchParams` (`useState(searchParams.get('purpose') ?? '')`). Clicking **Buy** (`/explore?purpose=sale`) and then **Rent** (`/explore?purpose=rent`) in the Navbar while already on `/explore` changes the URL briefly, which the `useEffect` immediately overwrites back to the stale state instead of syncing state from incoming URL changes.
2. **Hardcoded Fallback City Data (`client/src/pages/HomePage.tsx` lines 308–318)**:
   - When `popularCities` from `/api/properties/home-feed` is empty, `HomePage` renders hardcoded city counts/prices (`Mumbai: 2 listings, ₹3.65 Cr`, etc.), fabricating platform metrics instead of showing an honest empty state.
3. **Missing Save Toggle on HomePage Cards (`client/src/pages/HomePage.tsx`)**:
   - `PropertyCard` components on `HomePage` omit `isSaved` and `onToggleSave`, hiding the save button on Featured and Recently Added cards.
4. **Object URL Memory Leak (`client/src/components/property/PropertyForm.tsx` line 388)**:
   - `URL.createObjectURL(file)` is invoked directly inside JSX render on every render without memoization or `URL.revokeObjectURL` cleanup.
5. **Property Status & View Count Quirks (`server/src/services/propertyService.ts`)**:
   - Line 73 has `user.role === 'admin' ? 'active' : 'active'` (dead branch).
   - Line 264 increments `viewsCount` even when the owner views their own property or edits it (`EditPropertyPage` calls `getDetail`, inflating `viewsCount` on every edit!).
   - Line 346 allows a seller to change `status` from `'rejected'` back to `'active'` via `PATCH /api/properties/:id`, bypassing admin moderation.
6. **Unused `getMailTransporter` / Missing Production Structured Logging**:
   - Error/request logging uses ad-hoc `console.info` / `console.error` calls without request correlation or structured formatting.

---

## 4. Security Findings

1. **DOM XSS in Leaflet Map Popups (`client/src/components/map/PropertyMap.tsx` lines 77–85) — HIGH**:
   - `property.title`, `property.location.locality`, `property.location.city`, and `property.slug` are interpolated unescaped into raw HTML passed to `marker.bindPopup(popupHtml)`. A malicious seller setting a title with HTML/JS markup could trigger XSS when a user clicks a map pin. **Fix**: Escape all dynamic values and validate image URLs.
2. **Nested Query Parameter NoSQL Injection Gap (`server/src/middleware/sanitize.ts` lines 28–35) — HIGH**:
   - `sanitizeRequest` computes `sanitizedQuery = sanitizeValue(req.query)`, then only deletes top-level keys missing from `sanitizedQuery`. For nested query objects like `?city[$ne]=Mumbai` or `?price[$gt]=0`, the top-level key `city` remains in `req.query` with the unsanitized `{ $ne: 'Mumbai' }` object intact. (Zod catches most typed fields, but untyped or string-coerced paths remain vulnerable.) **Fix**: Deep-sanitize and assign cleaned values back, plus reject object values on scalar query fields.
3. **Unescaped Regex in AI Search (`server/src/services/aiService.ts` line 356) — MEDIUM**:
   - `new RegExp(intent.city, 'i')` does not escape regex metacharacters (`escapeRegex`). If LLM output or parsed input contains regex characters, it can cause ReDoS or query errors. **Fix**: Apply `escapeRegex`.
4. **Missing Dedicated AI Rate Limiter (`server/src/routes/aiRoutes.ts`) — MEDIUM**:
   - `POST /api/ai/search` shares the general 300 requests / 15 min limit, leaving Gemini and Firecrawl quotas exposed to rapid automated requests. **Fix**: Add strict `aiRateLimiter` (e.g., 20 requests / 15 min).
5. **Public Owner Contact Exposure (`server/src/services/propertyService.ts` line 245) — LOW/MEDIUM**:
   - `getPropertyByIdOrSlug` populates `owner.email` and `owner.phone` for unauthenticated visitors. **Fix**: Only expose seller direct phone/email to authenticated users (or expose `owner.name`, `agencyName`, `reraId`, `isVerified` publicly and encourage in-app messaging / viewing booking for guests).
6. **File Upload Magic-Byte Validation (`server/src/middleware/upload.ts`) — LOW/MEDIUM**:
   - Currently checks `file.mimetype` header only (which can be spoofed). **Fix**: Validate file buffer magic bytes (JPEG/PNG/WEBP/PDF) before uploading to ImageKit.

---

## 5. UI/UX & Accessibility Problems

- **Navigation Gaps**: Navbar lacks links to Price Intelligence, Saved Searches, Messages, and Notifications Center; Mobile menu lacks role-specific links (`My Listings`, `Create Property`, `Admin`, `Messages`).
- **Explore Layout**: Split-screen desktop view (scrollable listing cards + sticky interactive map) is much cleaner and more usable than stacking a full-width map above 3 columns of cards.
- **Property Details Hierarchy**: Lacks integrated Home Loan EMI Calculator, Nearby Amenities explorer, Nivaas Verification badge/status breakdown, and direct "Message Owner / Advisor" CTA.
- **Role Dashboards**: Buyers, Sellers, and Agents currently share one generic dashboard without role-focused KPIs, inquiry/lead pipelines, or verification status trackers.

---

## 6. Database & Performance Improvements

- **Missing Indexes**:
  - `Property`: Add compound index `{ status: 1, 'location.city': 1, 'location.locality': 1, propertyType: 1 }` for Price Intelligence aggregations; add `{ 'nivaasVerification.status': 1, createdAt: -1 }` for admin verification queues.
  - `Appointment`: Add `{ owner: 1, status: 1, scheduledDate: 1 }` and `{ requester: 1, scheduledDate: -1 }`.
  - New collections (`Conversation`, `Message`, `Notification`, `SavedSearch`) need tailored compound indexes (`participants`, `conversation + createdAt`, `user + isRead + createdAt`, `notificationsEnabled + filters.purpose`).
- **Query Efficiency**:
  - In `EditPropertyPage.tsx`, fetching property details should not inflate `viewsCount` (support `?trackView=false` or separate view tracking from edit loading).
  - Add server-side caching (`Map` TTL cache) for external OpenStreetMap Overpass nearby-amenity lookups to respect OSM usage policies and avoid rate-limiting.

---

## 7. Testing Gaps

- No backend tests yet for:
  - Price Intelligence aggregation accuracy & sample-size metadata
  - Map bounding-box spatial queries
  - Property verification submission, document upload, admin approve/reject, and history
  - Real-time Socket.IO auth, conversation membership authorization, and message persistence
  - Saved searches matching, notification creation, and duplicate-alert prevention
  - Nested query NoSQL injection sanitization
- No frontend tests yet for:
  - Home Loan EMI calculation accuracy and chart rendering
  - Price Intelligence empty/insufficient data states
  - Explore URL filter synchronization
  - Messaging UI, Notification Center, Saved Searches, and Verification status badges

---

## 8. Recommended Implementation Order

1. **Phase 1 — Security Fixes, DB Models & Core Backend Upgrades**:
   - Fix `sanitize.ts`, `upload.ts` (magic-byte checks), `aiService.ts` regex escaping, `aiRateLimiter`, `propertyService.ts` moderation/view-count guards, and privacy-aware owner projection.
   - Add `Notification`, `SavedSearch`, `Conversation`, `Message` models + `Property.nivaasVerification` & `User.notificationPreferences`.
2. **Phase 2 — New Backend Modules & Socket.IO**:
   - Price Intelligence (`/api/analytics/price-intelligence`), Map bounds + Nearby Amenities (`/api/properties` + `/api/properties/:id/amenities`), Verification (`/api/verifications`, `/api/admin/verifications`), Saved Searches + Alert Engine (`/api/saved-searches`), Notification Center (`/api/notifications`), and Socket.IO + `/api/messages`.
3. **Phase 3 — Frontend UI/UX Transformation & Feature Integration**:
   - Fix `PropertyMap.tsx` XSS + add split-screen + bounds search + nearby amenities; fix `ExplorePropertiesPage.tsx` URL sync; fix `HomePage.tsx` honest empty states & card save toggles; fix `PropertyForm.tsx` object URL cleanup.
   - Build `EmiCalculator`, `PriceIntelligencePage`, `MessagesPage` + `SocketContext`, `NotificationsPage` + Navbar bell, `SavedSearchesPage` + Save Search modal, Seller/Admin Verification UI, and tailored Buyer/Seller/Agent dashboards.
4. **Phase 4 — Testing, CI & Repository Documentation**:
   - Expand backend & frontend Vitest suites, verify all builds and live localhost checks, write `ARCHITECTURE.md`, `API_DOCUMENTATION.md`, `CONTRIBUTING.md`, `.github/workflows/ci.yml`, and update `README.md`.
