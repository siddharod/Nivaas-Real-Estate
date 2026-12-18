# Nivaas Architecture (`ARCHITECTURE.md`)

## 1. High-Level System Architecture

```text
+-----------------------+       HTTPS / REST + Cookies       +------------------------+
|  React 19 + Vite SPA  | <--------------------------------> |  Express + TS Backend  |
|  (Vercel / localhost) |       WSS / Socket.IO + Cookies    |  (Render / localhost)  |
+-----------------------+ <--------------------------------> +-----------+------------+
                                                                         |
                 +---------------------+---------------------+-----------+------------+
                 |                     |                     |                        |
                 v                     v                     v                        v
        +----------------+   +------------------+   +----------------+      +------------------+
        | MongoDB Atlas  |   |   ImageKit CDN   |   |   Brevo SMTP   |      |  OSM Overpass /  |
        |   (Mongoose)   |   |  (Photos & Docs) |   |  (Nodemailer)  |      | Optional AI Hub  |
        +----------------+   +------------------+   +----------------+      +------------------+
```

---

## 2. Backend Layers (`server/src/`)

- **Entrypoint (`server.ts`, `app.ts`, `socket.ts`)**:
  - `http.createServer(app)` hosts both Express REST routes and the Socket.IO server (`initSocketServer`).
  - Middleware chain: `helmet` → allowlisted `cors` (`credentials: true`) → `express.json(1mb)` → `cookieParser` → `sanitizeRequest` → `apiRateLimiter` → domain routers → `notFoundHandler` → `errorHandler`.
- **Authentication & Authorization**:
  - HTTP-only JWT cookie (`nivaas_token`) verified on both REST (`authenticate` / `optionalAuth`) and Socket.IO handshakes.
  - RBAC roles: `buyer`, `seller`, `agent`, `admin`. Property edits/deletes check ownership or admin role; conversations verify `participants` membership.
- **Database Models & Indexes (`server/src/models/`)**:
  - `User`: `email` (unique), `role`, `isActive`, `notificationPreferences`.
  - `Property`: `slug` (unique), `2dsphere` GeoJSON `location.coordinates`, compound filter indexes, `createdAt`, `nivaasVerification` (`unverified | pending | verified | rejected` + document history) kept strictly separate from `reraNumber`.
  - `Appointment`: partial unique index `(property, scheduledDate, timeSlot)` for active slots (`pending | confirmed`), plus `(owner, status, scheduledDate)` and `(requester, scheduledDate)`.
  - `Conversation` & `Message`: unique `(property, buyer, seller)`, `(participants, lastMessageAt)`, `(conversation, createdAt)`, sparse unique `(conversation, sender, clientMessageId)` for duplicate-safe delivery.
  - `SavedSearch`: `(notificationsEnabled, filters.purpose, filters.city)` and `matchedPropertyIds` for atomic alert deduplication.
  - `Notification`: `(user, isRead, createdAt)` for fast unread counts and history.
  - `Favorite`, `RecentlyViewed`, `Report`, `NewsletterSubscriber`, `ContactInquiry`.

---

## 3. Frontend Layers (`client/src/`)

- **State Contexts (`client/src/context/`)**:
  - `AuthContext`: Hydrates session via `GET /api/auth/me`.
  - `SocketContext`: Connects `socket.io-client` when authenticated; tracks online presence and relays `notification:new`, `message:new`, and `message:read`.
  - `CompareContext`: Persists up to 3 shortlisted property IDs in `localStorage`.
  - `ThemeContext` & `ToastContext`: Light/dark editorial theme tokens + non-blocking toast alerts.
- **Code Splitting**:
  - All 28 pages are lazy-loaded via `React.lazy` + `Suspense` in `src/App.tsx`.
  - Heavy modules (`Leaflet`, `Recharts`) bundle into dedicated route chunks.
