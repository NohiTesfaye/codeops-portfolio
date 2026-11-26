import { CanActivate, ExecutionContext, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { EventPolicy, EventPolicyAction } from './event.policy';
import { EventsService } from './events.service';

export const EVENT_ACTION_KEY = 'eventAction';

// Declares what the route does to the event, e.g. @RequireEventAccess('update')
export const RequireEventAccess = (action: EventPolicyAction) =>
  SetMetadata(EVENT_ACTION_KEY, action);

// Policy-aware guard. It must load the resource BEFORE deciding, because the status code
// depends on it: missing event/session -> 404 for every role (even students), then the policy.
// Runs after the global JwtAuthGuard, so req.user is already set.
@Injectable()
export class EventAccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly events: EventsService,
    private readonly policy: EventPolicy,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const action =
      this.reflector.get<EventPolicyAction>(EVENT_ACTION_KEY, context.getHandler()) ?? 'update';
    const { id, sessionId } = req.params as Record<string, string>;

    const event = this.events.findOne(id); // 404 if the event is missing
    if (sessionId) {
      this.events.findSession(id, sessionId); // 404 if missing OR it belongs to another event
    }

    this.policy.assertCan(req.user, action, event); // student 403, foreign organizer 404
    return true;
  }
}
