import { Body, Controller, Get, Param, Post, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Public } from '../common/public.decorator';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';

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

  // Not @Public(): needs "Authorization: Bearer <accessToken>"
  @ApiBearerAuth()
  @Post() // 201 Created
  create(@Body() body: CreateEventDto) {
    return this.eventsService.create(body);
  }
}
