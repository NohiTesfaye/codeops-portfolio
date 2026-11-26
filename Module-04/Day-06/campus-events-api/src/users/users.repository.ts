import { Role, User } from './user.entity';

export interface NewUser {
  id?: string; // only used for seeding fixed test users; registration leaves it out
  email: string;
  passwordHash: string;
  roles: Role[];
}

// Abstract class = the interface AND the DI token.
// Swap the implementation (TypeORM, Prisma, ...) without touching AuthService.
export abstract class UsersRepository {
  abstract findByEmail(email: string): Promise<User | null>;
  abstract findById(id: string): Promise<User | null>;
  abstract create(data: NewUser): Promise<User>;
  abstract setRefreshHash(id: string, hash: string | null): Promise<void>;
}
