## Authorization (Day 62)

**Roles.** `student` (default at registration, formerly `user`), `organizer`, `admin`. The role list travels in the JWT and ends up in `req.user.roles`; the existing JWT auth is unchanged. Admin and organizer accounts can't be self-registered; fixed test users are seeded at startup (non-production only).

**Ownership.** Every event has an `organizerId`. It is set from `req.user.id` when an event is created and is never accepted from the request body (`forbidNonWhitelisted` returns 400 if it is sent).

**Policy.** `EventPolicy` answers "may this user do this action on this event?": ADMIN always, ORGANIZER only if `event.organizerId === user.id`, STUDENT never.

**Guard.** `EventAccessGuard` loads the event (and the session, checking it belongs to the URL's event) before asking the policy, so the status codes are:
- event or session missing, or session under another event: **404** for every role
- student: **403**
- organizer who doesn't own the event: **404** (the API doesn't reveal it exists)

**Service.** `update` and `updateSession` call the same policy again, so the ownership rule still holds if the service is called from somewhere else. `create` is limited to admin and organizer and takes the owner from the authenticated user.

**Routes.** `PATCH /api/events/:id` and `PATCH /api/events/:id/sessions/:sessionId`.

**Test users** (password `Test-Passw0rd!`, local testing only): admin@campus.edu (user-1), organizer10@campus.edu (user-10), organizer20@campus.edu (user-20), student30@campus.edu (user-30).
