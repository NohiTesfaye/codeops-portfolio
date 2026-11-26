import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as argon2 from 'argon2';
import { Role } from './user.entity';
import { UsersRepository } from './users.repository';

// Fixed IDs so they match `organizerId` on the seeded events.
// Registration can never create an ADMIN or ORGANIZER, so test accounts are seeded here.
// Obviously fake credentials, for local testing only.
export const TEST_PASSWORD = 'Test-Passw0rd!';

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
    if (process.env.NODE_ENV === 'production') return; // never seed known passwords in prod

    const passwordHash = await argon2.hash(TEST_PASSWORD);
    for (const u of TEST_USERS) {
      if (await this.users.findById(u.id)) continue;
      await this.users.create({ id: u.id, email: u.email, passwordHash, roles: [u.role] });
    }
    this.logger.log(`Seeded ${TEST_USERS.length} test users (password: ${TEST_PASSWORD})`);
  }
}
