import { Module } from '@nestjs/common';
import { InMemoryUsersRepository } from './in-memory-users.repository';
import { SeedUsersService } from './seed-users.service';
import { UsersRepository } from './users.repository';

@Module({
  providers: [
    { provide: UsersRepository, useClass: InMemoryUsersRepository },
    SeedUsersService,
  ],
  exports: [UsersRepository],
})
export class UsersModule {}
