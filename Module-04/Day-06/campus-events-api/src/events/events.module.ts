import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { LoggerMiddleware } from '../common/logger.middleware';

@Module({
  controllers: [EventsController],
  providers: [EventsService],
})
export class EventsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes(EventsController);
  }
}