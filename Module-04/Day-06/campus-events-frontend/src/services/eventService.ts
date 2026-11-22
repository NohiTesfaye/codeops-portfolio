import type {
  Event,
  Session,
  PaginatedEvents,
  CreateEventInput,
  EventQuery,
} from "@/types/event";
import { ApiError, authRequest, request } from "./http";

export { ApiError };

export function getEvents(
  query: EventQuery = {},
  signal?: AbortSignal,
): Promise<PaginatedEvents> {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  const qs = params.toString();
  return request<PaginatedEvents>(`/events${qs ? `?${qs}` : ""}`, { signal });
}

export function getUpcomingEvents(): Promise<Event[]> {
  return request<Event[]>("/events/upcoming");
}

export function getEventById(id: string): Promise<Event> {
  return request<Event>(`/events/${encodeURIComponent(id)}`);
}

export function getEventSessions(id: string): Promise<Session[]> {
  return request<Session[]>(`/events/${encodeURIComponent(id)}/sessions`);
}

export function getSession(id: string, sessionId: string): Promise<Session> {
  return request<Session>(
    `/events/${encodeURIComponent(id)}/sessions/${encodeURIComponent(sessionId)}`,
  );
}

// POST /events needs a logged-in user (Bearer token).
export function createEvent(event: CreateEventInput): Promise<Event> {
  return authRequest<Event>("/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  });
}
