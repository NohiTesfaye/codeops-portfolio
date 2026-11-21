# Campus Events API

A REST API built with **NestJS** and **TypeScript** where students can discover campus events,
view event details and browse the sessions of each event. It supports filtering, sorting and
pagination, and uses **JWT authentication** to protect event creation.

Data is stored in memory (no database), so it resets whenever the server restarts.

## Technologies

NestJS • TypeScript • class-validator / class-transformer • Passport JWT • Argon2 • Swagger

## Installation and run

```bash
npm install
```

Create a `.env` file in the project root (copy `.env.example`) and set two **different** long
random secrets:

```
JWT_ACCESS_SECRET=your-long-random-access-secret
JWT_REFRESH_SECRET=your-different-long-random-refresh-secret
```

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the server:

```bash
npm run start:dev
```

- API: http://localhost:3000/api
- Swagger docs: http://localhost:3000/docs

`.env` is git-ignored. Never commit real secrets.

## Project structure

```
src/
  main.ts                      global prefix /api, ValidationPipe, CORS, Swagger
  app.module.ts                config, users, auth, events + global JwtAuthGuard
  events/
    events.module.ts           connects the feature
    events.controller.ts       routes, @Param / @Query / @Body
    events.service.ts          find, filter, sort, paginate, create
    event.types.ts             types
    dto/                       CreateEventDto, FindEventsQueryDto
    data/seed.ts               8 events, 5 sessions
  auth/                        register, login, refresh, logout, JwtStrategy, JwtAuthGuard
  users/                       User entity, UsersRepository interface, in-memory implementation
  common/
    public.decorator.ts        @Public() opt-out for the global guard
    logger.middleware.ts       logs method, URL, status code and duration
```

## Event data

- **Event:** `id`, `title`, `description`, `location`, `eventDate`, `category`, `isPublished`
- **Session:** `id`, `eventId`, `title`, `startsAt`, `endsAt`, `room`

## Endpoints

All routes start with `/api`.

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/events` | public | List events (filter, sort, paginate) |
| GET | `/events/upcoming` | public | Events dated today or later |
| GET | `/events/published` | public | Only published events |
| GET | `/events/:id` | public | One event (404 if missing) |
| GET | `/events/:id/sessions` | public | Sessions of an event |
| GET | `/events/:id/sessions/:sessionId` | public | One session (404 if it does not belong to the event) |
| POST | `/events` | **token** | Create an event (400 if invalid, 201 on success) |

`/events/upcoming` and `/events/published` are declared **before** `/events/:id`; otherwise Nest
would treat the words "upcoming" and "published" as an event ID.

### Query parameters for `GET /events`

| Query | Meaning | Example |
|---|---|---|
| `category` | Filter by category | `?category=technology` |
| `location` | Filter by location (contains, case-insensitive) | `?location=main` |
| `isPublished` | Filter by publication status | `?isPublished=true` |
| `sortBy` | `eventDate` or `title` | `?sortBy=eventDate` |
| `order` | `asc` or `desc` | `?order=desc` |
| `page` | Page number, starts at 1 | `?page=2` |
| `limit` | Items per page (default 5, max 100) | `?limit=3` |
| `search` | Words in the title | `?search=cloud` |
| `dateFrom`, `dateTo` | Date range | `?dateFrom=2026-12-01` |

Response:

```json
{ "items": [], "total": 8, "page": 2, "limit": 3, "totalPages": 3 }
```

The header `X-Total-Count` also contains the total number of matching events.

## How filtering, sorting and pagination work

The service applies three steps in this order:

1. **Filter** by category, location, publication status, search text and date range.
2. **Sort** a *copy* of the filtered list (`[...result].sort(...)`) so the original seed data is never changed.
3. **Paginate** the sorted result:

```
offset = (page - 1) * limit
items  = sortedEvents.slice(offset, offset + limit)
```

Filtering comes first so `total` and `totalPages` describe only the matching events. Unsupported
`sortBy` or `order` values, or an invalid `page` / `limit`, return **400**.

## Authentication (JWT)

| Route | Access | Purpose |
|---|---|---|
| POST `/auth/register` | public | Create a user (409 on duplicate email, never returns a hash) |
| POST `/auth/login` | public | Returns `accessToken` (15 min) and `refreshToken` (7 days) |
| POST `/auth/refresh` | public | Verifies the stored hash and rotates both tokens |
| POST `/auth/logout` | token | Clears the stored refresh hash |
| GET `/auth/me` | token | Returns the logged-in user (`req.user`) |

Send the access token as `Authorization: Bearer <accessToken>`.

How it works:

- Passwords are hashed with **Argon2**. The refresh token is stored only as a hash.
- `JwtStrategy` pins the algorithm to HS256. `JwtAuthGuard` is registered **globally**, so every
  route needs a token unless it is marked `@Public()`.
- Login returns the same 401 message for an unknown email and a wrong password.
- Refresh tokens **rotate**: each refresh issues a new pair, and replaying an old refresh token
  returns 401 and revokes the session.
- Logging in again replaces the stored refresh hash, so it signs out the earlier session.
- Logout blocks future refreshes, but an access token that was already issued stays valid until it
  expires (up to 15 minutes).
- Extra fields in a request body (for example `roles` on register) are rejected with 400.

## Status codes

| Code | When |
|---|---|
| 200 | Successful GET, login, refresh, logout |
| 201 | Event created, user registered |
| 400 | Invalid body, invalid query value, extra fields |
| 401 | Missing, invalid or expired token; wrong credentials |
| 404 | Event not found, or session does not belong to the event |
| 409 | Email already registered |

## Testing

Use Thunder Client, Postman, curl or the included `requests-auth.http` file.
Fill in the **Result** column with what you got and add screenshots to a `screenshots/` folder.

### Events

| No. | Test | Request | Expected | Result |
|---|---|---|---|---|
| 1 | Get all events | `GET /api/events` | 200, 5 items, total 8 | |
| 2 | Filter by category | `GET /api/events?category=technology` | 200, only technology | |
| 3 | Filter by status | `GET /api/events?isPublished=true` | 200, only published | |
| 4 | Sort and paginate | `GET /api/events?sortBy=eventDate&order=asc&page=2&limit=2` | 200, page 2 | |
| 5 | Upcoming events | `GET /api/events/upcoming` | 200, no past events | |
| 6 | Existing event | `GET /api/events/evt-101` | 200 | |
| 7 | Missing event | `GET /api/events/not-real` | 404 | |
| 8 | Sessions of an event | `GET /api/events/evt-101/sessions` | 200, 3 sessions | |
| 9 | Session under its event | `GET /api/events/evt-101/sessions/ses-201` | 200 | |
| 10 | Create valid event (with token) | `POST /api/events` | 201 | |
| 11 | Create event, missing title | `POST /api/events` | 400 | |
| 12 | Create event without token | `POST /api/events` | 401 | |

### Authentication

| No. | Test | Expected | Result |
|---|---|---|---|
| 1 | Register | 201, no hash in response | |
| 2 | Register same email | 409 | |
| 3 | Login with wrong password | 401 | |
| 4 | Login with unknown email | 401, same message | |
| 5 | Login | 200, access and refresh tokens | |
| 6 | `GET /auth/me` without token | 401 | |
| 7 | `GET /auth/me` with token | 200 | |
| 8 | Refresh | 200, new pair | |
| 9 | Refresh with the old token again | 401 | |
| 10 | Register with an extra `roles` field | 400 | |
| 11 | Logout | 200 | |
| 12 | Refresh after logout | 401 | |

## Reflection questions

1. **Path parameter vs query parameter?** A path parameter identifies one resource
   (`/events/evt-101`); a query parameter filters or shapes a collection (`/events?category=technology`).
2. **Why declare `/upcoming` before `/:id`?** Routes match in declaration order. If `/:id` came first,
   `upcoming` would be captured as an ID and return 404.
3. **Why filter before paginating?** So `total` and `totalPages` reflect the matching events and every
   page is filled with matching items.
4. **Page 3, limit 5?** Offset = (3 − 1) × 5 = 10, so the page starts at array index 10.
5. **Why does the controller call the service?** It keeps the controller thin and the business logic
   reusable and testable.
6. **Status code for a missing event?** 404 Not Found, because the request was valid but the resource
   does not exist.
