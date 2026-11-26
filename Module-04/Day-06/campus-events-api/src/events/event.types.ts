export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  location: string;
  eventDate: string; // ISO date string
  category: string;
  isPublished: boolean;
  organizerId: string; // owner of this event; always taken from req.user, never from the body
}

export interface EventSession {
  id: string;
  eventId: string;
  title: string;
  startsAt: string;
  endsAt: string;
  room: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
