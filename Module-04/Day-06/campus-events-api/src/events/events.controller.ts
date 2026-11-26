import { Body, Controller, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { Public } from '../common/public.decorator';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { Role } from '../users/user.entity';
import { EventAccessGuard, RequireEventAccess } from './event-access.guard';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

@ApiTags('events')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Public()
  @Get()
  findAll(@Query() query: FindEventsQueryDto, @Res({ passthrough: true }) res: Response) {
    const result = this.eventsService.findAll(query);
    res.setHeader('X-Total-Count', result.total);
    return result;
  }

  // STATIC routes must come BEFORE the dynamic ':id' route
  @Public()
  @Get('upcoming')
  findUpcoming() {
    return this.eventsService.findUpcoming();
  }

  @Public()
  @Get('published')
  findPublished() {
    return this.eventsService.findPublished();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  @Public()
  @Get(':id/sessions')
  findSessions(@Param('id') id: string) {
    return this.eventsService.findSessions(id);
  }

  @Public()
  @Get(':id/sessions/:sessionId')
  findSession(@Param('id') id: string, @Param('sessionId') sessionId: string) {
    return this.eventsService.findSession(id, sessionId);
  }

  // Only ADMIN and ORGANIZER may create. The owner is req.user.id (set in the service).
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.Admin, Role.Organizer)
  @Post() // 201 Created
  create(@Body() body: CreateEventDto, @Req() req: AuthenticatedRequest) {
    return this.eventsService.create(req.user, body);
  }

  // NOTE: no role-only guard here. EventAccessGuard loads the event first, so a missing
  // event is 404 for everyone (a plain role guard would give a student 403 on a missing event).
  @ApiBearerAuth()
  @UseGuards(EventAccessGuard)
  @RequireEventAccess('update')
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: UpdateEventDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.eventsService.update(req.user, id, body);
  }

  @ApiBearerAuth()
  @UseGuards(EventAccessGuard)
  @RequireEventAccess('manageSessions')
  @Patch(':id/sessions/:sessionId')
  updateSession(
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
    @Body() body: UpdateSessionDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.eventsService.updateSession(req.user, id, sessionId, body);
  }
}
