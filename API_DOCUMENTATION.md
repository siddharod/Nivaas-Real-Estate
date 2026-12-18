# Nivaas REST & Socket.IO API Documentation (`API_DOCUMENTATION.md`)

Base URL: `/api`  
Response envelope:
- Success: `{ "success": true, "message"?: string, "data": T, "meta"?: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "code": string, "message": string, "errors"?: Record<string, string[]> }`

---

## 1. Health & Public
- `GET /api/health` — Returns service & MongoDB connection state.
- `POST /api/public/newsletter` — `{ email }`
- `POST /api/public/contact` — `{ name, email, phone?, subject, message }`

## 2. Auth & Users
- `POST /api/auth/register` — `{ name, email, password, phone?, role: "buyer"|"seller"|"agent", city?, agencyName?, reraId? }`
- `POST /api/auth/login` — `{ email, password }` (sets HTTP-only cookie)
- `POST /api/auth/logout` — Clears session cookie
- `GET /api/auth/me` *(Auth)* — Returns current user
- `POST /api/auth/forgot-password` — `{ email }`
- `POST /api/auth/reset-password` — `{ token, password }`
- `GET /api/users/dashboard` *(Auth)* — Role-agnostic summary stats, chart series, upcoming visits
- `GET /api/users/recently-viewed` *(Auth)* — Recently viewed properties
- `PATCH /api/users/profile` *(Auth)* — Update profile details
- `PATCH /api/users/password` *(Auth)* — `{ currentPassword, newPassword }`

## 3. Properties, Bounds & Amenities
- `GET /api/properties/home-feed` — `{ featured, recent, popularCities }`
- `GET /api/properties` — Backend filters: `q`, `city`, `locality`, `purpose`, `propertyType`, `minPrice`, `maxPrice`, `bhk`, `minCarpetArea`, `maxCarpetArea`, `furnishing`, `amenities`, `possessionStatus`, `verifiedOnly`, `neLat`, `neLng`, `swLat`, `swLng`, `sort`, `page`, `limit`
- `GET /api/properties/:id?trackView=true|false` — Detail + similar properties (redacts owner email/phone for unauthenticated callers)
- `GET /api/properties/:id/amenities?radius=2000` — Cached OpenStreetMap Overpass nearby amenities
- `GET /api/properties/my-listings` *(Seller/Agent/Admin)*
- `POST /api/properties` *(Seller/Agent/Admin, multipart `images` max 4)*
- `PATCH /api/properties/:id` *(Owner/Admin, multipart `images` max 4)*
- `DELETE /api/properties/:id` *(Owner/Admin)*
- `POST /api/properties/:id/report` — `{ reason, details }`

## 4. Price Intelligence Analytics
- `GET /api/analytics/price-intelligence` — Query: `city`, `locality`, `purpose`, `propertyType`, `fromDate`, `toDate`. Returns `coverage` (with sample size & disclaimer), `summary`, `localityStats`, `priceTrends`, `segmentComparison`, `budgetAnalysis`.

## 5. Appointments
- `GET /api/appointments/slots/:propertyId?date=YYYY-MM-DD`
- `POST /api/appointments` — Guest or authenticated slot booking
- `GET /api/appointments/mine` *(Auth)* — `{ requested, received }`
- `PATCH /api/appointments/:id/status` *(Auth)* — `{ status: "confirmed"|"cancelled", cancellationReason? }`

## 6. Favorites & Compare
- `GET /api/favorites` *(Auth)*
- `GET /api/favorites/ids` *(Auth)*
- `POST /api/favorites/:propertyId/toggle` *(Auth)*
- `DELETE /api/favorites/:propertyId` *(Auth)*
- `GET /api/compare?ids=id1,id2,id3`

## 7. Property Verification
- `GET /api/verifications/my-submissions` *(Seller/Agent/Admin)*
- `POST /api/verifications/:propertyId` *(Owner/Admin, multipart `documents` max 3)* — `{ ownershipType, submittedNotes? }`
- `GET /api/admin/verifications` *(Admin)*
- `PATCH /api/admin/verifications/:propertyId` *(Admin)* — `{ decision: "verified"|"rejected", rejectionReason? }`

## 8. Saved Searches & Notifications
- `GET /api/saved-searches` *(Auth)*
- `POST /api/saved-searches` *(Auth)* — `{ name, filters, notificationsEnabled?, emailAlertsEnabled? }`
- `PATCH /api/saved-searches/:id` *(Auth)*
- `DELETE /api/saved-searches/:id` *(Auth)*
- `GET /api/notifications` *(Auth)*
- `PATCH /api/notifications/read-all` *(Auth)*
- `PATCH /api/notifications/:id/read` *(Auth)*
- `PATCH /api/notifications/preferences` *(Auth)*

## 9. Real-Time Messaging (REST + Socket.IO)
- `GET /api/messages/conversations` *(Auth)*
- `POST /api/messages/conversations` *(Auth)* — `{ propertyId }`
- `GET /api/messages/conversations/:id/messages` *(Participant)*
- `POST /api/messages/conversations/:id/messages` *(Participant, rate-limited)* — `{ body, clientMessageId? }`
- **Socket.IO Events**:
  - Client → Server: `conversation:join(conversationId)`, `conversation:leave(conversationId)`
  - Server → Client: `message:new`, `message:read`, `notification:new`, `presence:update`

## 10. Admin & Optional AI Hub
- `GET /api/admin/overview`, `/users`, `/properties`, `/appointments`, `/reports`, `/verifications`
- `PATCH /api/admin/users/:id`, `/properties/:id`, `/appointments/:id`, `/reports/:id`, `/verifications/:propertyId`
- `GET /api/ai/status`, `POST /api/ai/search` *(Rate-limited, gated by `ENABLE_AI_HUB`)*
