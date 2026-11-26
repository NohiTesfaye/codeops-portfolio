import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { Role } from '../users/user.entity';
import type { CampusEvent } from './event.types';

export type EventPolicyAction = 'update' | 'manageSessions';

// Answers one question: may THIS user do THIS action on THIS event?
//   ADMIN     -> always
//   ORGANIZER -> only when event.organizerId === their own id
//   STUDENT   -> never
@Injectable()
export class EventPolicy {
  canCreate(user: AuthUser): boolean {
    return this.has(user, Role.Admin) || this.has(user, Role.Organizer);
  }

  can(user: AuthUser, _action: EventPolicyAction, event: CampusEvent): boolean {
    if (this.has(user, Role.Admin)) return true;
    if (this.has(user, Role.Organizer)) return event.organizerId === user.id;
    return false;
  }

  // Used by both the guard and the service, so the rule lives in exactly one place.
  assertCan(user: AuthUser, action: EventPolicyAction, event: CampusEvent): void {
    if (this.can(user, action, event)) return;

    // Organizer touching someone else's event: 404, same message as a real miss,
    // so the API doesn't reveal that the event exists.
    if (this.has(user, Role.Organizer)) {
      throw new NotFoundException(`Event with id "${event.id}" not found`);
    }
    // Visible resource, wrong role (e.g. student): 403.
    throw new ForbiddenException('You do not have permission to modify this event');
  }

  assertCanCreate(user: AuthUser): void {
    if (!this.canCreate(user)) {
      throw new ForbiddenException('Only admins and organizers can create events');
    }
  }

  private has(user: AuthUser, role: Role): boolean {
    return user.roles?.includes(role) ?? false;
  }
}
