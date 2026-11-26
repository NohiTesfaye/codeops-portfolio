import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { EventPolicy } from './event.policy';
import { EventAccessGuard } from './event-access.guard';
import { RolesGuard } from '../common/roles.guard';
import { LoggerMiddleware } from '../common/logger.middleware';

@Module({
  controllers: [EventsController],
  providers: [EventsService, EventPolicy, EventAccessGuard, RolesGuard],
})
export class EventsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes(EventsController);
  }
}
