# Campus Events – Frontend

A responsive **Next.js + TypeScript** web app where students discover campus events, browse sessions,
filter / sort / search events, and create new events after logging in. It talks to the **NestJS Campus
Events API** using the native **Fetch API** (no Axios, no React Router).

## Technologies
Next.js (App Router) • TypeScript • React • Fetch API • plain CSS

## Run it (two terminals)

**1. Backend** (the NestJS Campus Events API, port 3000):
```bash
cd campus-events-api
npm run start:dev
```
The backend needs `.env` with `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`, and CORS enabled
(`app.enableCors()` in `main.ts`).

**2. Frontend** (port 3001):
```bash
cd campus-events-frontend
npm install
cp .env.local.example .env.local      # Windows: copy .env.local.example .env.local
npm run dev
```
Open **http://localhost:3001**.

### Backend URL configuration
`.env.local`:
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
```
Restart `npm run dev` after changing it.

## Main features
- **Home** – hero section and upcoming events
- **All events** – cards, category / location / status filters, sorting, pagination, title search
- **Event details** – full event info and its sessions
- **Session details** – times, room and related event
- **Register / Login / Logout** – JWT authentication
- **Create event** – protected form with validation, success message and list refresh
- Loading, error, empty, not-found, success and form-validation states

## How it connects to the API
- `src/services/http.ts` – the only place that calls `fetch()`. `request()` is for public routes;
  `authRequest()` adds `Authorization: Bearer <accessToken>`.
- `src/services/eventService.ts` – event and session calls. `createEvent` uses `authRequest`.
- `src/services/authService.ts` – register, login, me, logout.
- `src/lib/tokenStore.ts` – saves the two tokens in `localStorage`.
- `src/components/AuthProvider.tsx` – React context holding the logged-in user.
- Filters, sorting and pagination are sent to the API as query parameters.
- Title search is frontend-only (the API has no search endpoint): while a search is active, up to 100
  filtered events are fetched, then filtered and paginated in the browser.
- Server Components fetch the public data for Home, Event details and Session details. `"use client"` is
  used only where there is interaction (navbar, filters, forms, pagination).

## How authentication works in the frontend
1. **Register / Login** call `POST /auth/register` and `POST /auth/login`. The returned `accessToken`
   (15 min) and `refreshToken` (7 days) are saved.
2. Protected calls (creating an event) send the access token as a Bearer header.
3. If the API answers **401**, the app calls `POST /auth/refresh` **once**, saves the new pair and
   retries the request. Only one refresh runs at a time, because the backend rotates refresh tokens and
   sending the same one twice would look like a replay and revoke the session.
4. **Logout** calls `POST /auth/logout` and clears the saved tokens.
5. `/create-event` shows a "Please log in" message when there is no session.

> Tokens are kept in `localStorage` to keep this class project simple. In a production browser app, an
> httpOnly, Secure, SameSite cookie is safer because JavaScript cannot read it.

## Testing checklist
| # | Test | Result |
|---|------|--------|
| 1 | Open the home page – dashboard loads | |
| 2 | Open all events – events are displayed | |
| 3 | Filter by category | |
| 4 | Filter by location | |
| 5 | Search by title | |
| 6 | Change sorting | |
| 7 | Navigate pagination | |
| 8 | Open event details | |
| 9 | View event sessions | |
| 10 | Open invalid event ID (`/events/not-real`) – not-found message | |
| 11 | Open `/create-event` while logged out – "Please log in" | |
| 12 | Register, then create a valid event – success message | |
| 13 | Submit an incomplete form – validation messages | |
| 14 | Logout, then try to create an event – blocked | |
| 15 | Stop the backend – error message, no crash | |

Add screenshots to a `screenshots/` folder.
