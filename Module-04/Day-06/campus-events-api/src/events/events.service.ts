import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { SEED_EVENTS, SEED_SESSIONS } from './data/seed';
import { CampusEvent, EventSession, PaginatedResult } from './event.types';
import { EventPolicy } from './event.policy';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';

@Injectable()
export class EventsService {
  // Copies, so updates never mutate the exported seed objects.
  private events: CampusEvent[] = SEED_EVENTS.map((e) => ({ ...e }));
  private sessions: EventSession[] = SEED_SESSIONS.map((s) => ({ ...s }));
  private nextId = 109;

  constructor(private readonly policy: EventPolicy) {}

  findAll(query: FindEventsQueryDto): PaginatedResult<CampusEvent> {
    const { category, location, isPublished, sortBy, order = 'asc', search, dateFrom, dateTo } = query;
    const page = query.page ?? 1;
    const limit = query.limit ?? 5;

    // 1. FILTER
    let result = this.events.filter((e) => {
      if (category && e.category.toLowerCase() !== category.toLowerCase()) return false;
      if (location && !e.location.toLowerCase().includes(location.toLowerCase())) return false;
      if (isPublished !== undefined && e.isPublished !== isPublished) return false;
      if (search && !e.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (dateFrom && new Date(e.eventDate) < new Date(dateFrom)) return false;
      if (dateTo && new Date(e.eventDate) > new Date(dateTo)) return false;
      return true;
    });

    // 2. SORT (on a copy, so seed data is never mutated)
    if (sortBy) {
      const dir = order === 'desc' ? -1 : 1;
      result = [...result].sort((a, b) =>
        sortBy === 'title'
          ? a.title.localeCompare(b.title) * dir
          : (new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()) * dir,
      );
    }

    // 3. PAGINATE
    const total = result.length;
    const start = (page - 1) * limit;
    const items = result.slice(start, start + limit);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  findUpcoming(): CampusEvent[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.events
      .filter((e) => new Date(e.eventDate) >= today)
      .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
  }

  findPublished(): CampusEvent[] {
    return this.events.filter((e) => e.isPublished);
  }

  findOne(id: string): CampusEvent {
    const event = this.events.find((e) => e.id === id);
    if (!event) throw new NotFoundException(`Event with id "${id}" not found`);
    return event;
  }

  findSessions(eventId: string): EventSession[] {
    this.findOne(eventId); // 404 if event is missing
    return this.sessions.filter((s) => s.eventId === eventId);
  }

  findSession(eventId: string, sessionId: string): EventSession {
    this.findOne(eventId);
    const session = this.sessions.find((s) => s.id === sessionId && s.eventId === eventId);
    if (!session) {
      throw new NotFoundException(`Session "${sessionId}" not found for event "${eventId}"`);
    }
    return session;
  }

  // Owner comes from the authenticated user, never from the request body.
  create(user: AuthUser, dto: CreateEventDto): CampusEvent {
    this.policy.assertCanCreate(user);
    const event: CampusEvent = {
      id: `evt-${this.nextId++}`,
      title: dto.title,
      description: dto.description,
      location: dto.location,
      eventDate: dto.eventDate,
      category: dto.category,
      isPublished: dto.isPublished ?? false,
      organizerId: user.id,
    };
    this.events.push(event);
    return event;
  }

  // The guard already checked access; the service checks again so the ownership rule
  // still holds if this method is ever called from somewhere else.
  update(user: AuthUser, id: string, dto: UpdateEventDto): CampusEvent {
    const event = this.findOne(id); // 404 first, for every role
    this.policy.assertCan(user, 'update', event); // student 403, foreign organizer 404
    Object.assign(event, this.definedOnly(dto));
    return event;
  }

  updateSession(
    user: AuthUser,
    eventId: string,
    sessionId: string,
    dto: UpdateSessionDto,
  ): EventSession {
    const event = this.findOne(eventId);
    const session = this.findSession(eventId, sessionId); // 404 if missing or wrong parent
    this.policy.assertCan(user, 'manageSessions', event);

    const startsAt = dto.startsAt ?? session.startsAt;
    const endsAt = dto.endsAt ?? session.endsAt;
    if (new Date(endsAt) <= new Date(startsAt)) {
      throw new BadRequestException('endsAt must be after startsAt');
    }

    Object.assign(session, this.definedOnly(dto));
    return session;
  }

  private definedOnly<T extends object>(dto: T): Partial<T> {
    return Object.fromEntries(Object.entries(dto).filter(([, v]) => v !== undefined)) as Partial<T>;
  }
}
