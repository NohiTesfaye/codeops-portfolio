import { Injectable, NotFoundException } from '@nestjs/common';
import { SEED_EVENTS, SEED_SESSIONS } from './data/seed';
import { CampusEvent, EventSession, PaginatedResult } from './event.types';
import { CreateEventDto } from './dto/create-event.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';

@Injectable()
export class EventsService {
  private events: CampusEvent[] = [...SEED_EVENTS];
  private sessions: EventSession[] = [...SEED_SESSIONS];
  private nextId = 109;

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

  create(dto: CreateEventDto): CampusEvent {
    const event: CampusEvent = {
      id: `evt-${this.nextId++}`,
      title: dto.title,
      description: dto.description,
      location: dto.location,
      eventDate: dto.eventDate,
      category: dto.category,
      isPublished: dto.isPublished ?? false,
    };
    this.events.push(event);
    return event;
  }
}
