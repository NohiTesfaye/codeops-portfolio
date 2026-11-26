import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as argon2 from 'argon2';
import { Role } from './user.entity';
import { UsersRepository } from './users.repository';

// Fixed IDs so they match organizerId on the seeded events.
// Registration cannot create ADMIN or ORGANIZER accounts.
export const TEST_USERS = [
  { id: 'user-1', email: 'admin@campus.edu', role: Role.Admin },
  { id: 'user-10', email: 'organizer10@campus.edu', role: Role.Organizer },
  { id: 'user-20', email: 'organizer20@campus.edu', role: Role.Organizer },
  { id: 'user-30', email: 'student30@campus.edu', role: Role.Student },
];

@Injectable()
export class SeedUsersService implements OnModuleInit {
  private readonly logger = new Logger(SeedUsersService.name);

  constructor(private readonly users: UsersRepository) {}

  async onModuleInit() {
    if (process.env.NODE_ENV === 'production') return;

    const testPassword = process.env.SEED_TEST_USERS_PASSWORD;

    if (!testPassword) {
      this.logger.warn(
        'Skipping test-user seeding: SEED_TEST_USERS_PASSWORD is not set.',
      );
      return;
    }

    const passwordHash = await argon2.hash(testPassword);

    for (const user of TEST_USERS) {
      if (await this.users.findById(user.id)) continue;

      await this.users.create({
        id: user.id,
        email: user.email,
        passwordHash,
        roles: [user.role],
      });
    }

    this.logger.log(`Seeded ${TEST_USERS.length} test users.`);
  }
}
