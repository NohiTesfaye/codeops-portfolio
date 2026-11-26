import {
  ConflictException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { randomUUID } from 'node:crypto';
import { Role, User } from '../users/user.entity';
import { UsersRepository } from '../users/users.repository';
import type { JwtPayload, TokenPair } from './auth.types';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const ACCESS_TTL_SECONDS = 15 * 60; // 15 minutes
const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const INVALID_CREDENTIALS = 'Invalid email or password';

@Injectable()
export class AuthService implements OnModuleInit {
  private dummyHash = '';

  constructor(
    private readonly users: UsersRepository,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    // Verified against when the email is unknown, so both login failures take similar time.
    this.dummyHash = await argon2.hash(randomUUID());
  }

  async register(dto: RegisterDto) {
    const email = this.normalize(dto.email);
    if (await this.users.findByEmail(email)) {
      throw new ConflictException('Email is already registered');
    }
    const user = await this.users.create({
      email,
      passwordHash: await argon2.hash(dto.password),
      roles: [Role.Student],
    });
    return this.toPublic(user); // never includes passwordHash / refreshHash
  }

  async login(dto: LoginDto): Promise<TokenPair> {
    const user = await this.users.findByEmail(this.normalize(dto.email));
    const valid = await argon2.verify(
      user?.passwordHash ?? this.dummyHash,
      dto.password,
    );
    // One message for "unknown email" and "wrong password".
    if (!user || !valid) throw new UnauthorizedException(INVALID_CREDENTIALS);
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string): Promise<TokenPair> {
    let payload: { sub: string };
    try {
      payload = await this.jwt.verifyAsync<{ sub: string }>(refreshToken, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.users.findById(payload.sub);
    if (!user || !user.refreshHash) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const matches = await argon2.verify(user.refreshHash, refreshToken);
    if (!matches) {
      // A validly signed but already-rotated token was replayed: revoke the session.
      await this.users.setRefreshHash(user.id, null);
      throw new UnauthorizedException('Invalid refresh token');
    }

    return this.issueTokens(user); // rotates BOTH tokens
  }

  // Clears the stored refresh hash, so refresh stops working.
  // Already-issued access tokens stay valid until they expire (15 min).
  async logout(userId: string) {
    await this.users.setRefreshHash(userId, null);
    return { message: 'Logged out' };
  }

  private async issueTokens(user: User): Promise<TokenPair> {
    const accessPayload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
    };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(accessPayload, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        algorithm: 'HS256',
        expiresIn: ACCESS_TTL_SECONDS,
        jwtid: randomUUID(), // unique per token, so rotation always yields a new access token
      }),
      this.jwt.signAsync(
        { sub: user.id },
        {
          secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
          algorithm: 'HS256',
          expiresIn: REFRESH_TTL_SECONDS,
          jwtid: randomUUID(), // makes every refresh token unique, even within the same second
        },
      ),
    ]);

    await this.users.setRefreshHash(user.id, await argon2.hash(refreshToken));
    return { accessToken, refreshToken };
  }

  private normalize(email: string) {
    return email.trim().toLowerCase();
  }

  private toPublic(user: User) {
    return { id: user.id, email: user.email, roles: user.roles };
  }
}
