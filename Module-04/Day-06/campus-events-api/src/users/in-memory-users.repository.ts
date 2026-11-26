import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { NewUser, UsersRepository } from './users.repository';
import { User } from './user.entity';

@Injectable()
export class InMemoryUsersRepository extends UsersRepository {
  private readonly users = new Map<string, User>();

  async findByEmail(email: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.email === email) return { ...user };
    }
    return null;
  }

  async findById(id: string): Promise<User | null> {
    const user = this.users.get(id);
    return user ? { ...user } : null;
  }

  async create(data: NewUser): Promise<User> {
    if (await this.findByEmail(data.email)) {
      throw new Error('Duplicate email');
    }
    const user: User = {
      id: data.id ?? randomUUID(),
      email: data.email,
      passwordHash: data.passwordHash,
      roles: [...data.roles],
      refreshHash: null,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return { ...user };
  }

  async setRefreshHash(id: string, hash: string | null): Promise<void> {
    const user = this.users.get(id);
    if (user) user.refreshHash = hash;
  }
}
