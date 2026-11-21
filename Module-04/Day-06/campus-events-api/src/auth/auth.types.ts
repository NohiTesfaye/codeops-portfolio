import type { Request } from 'express';
import type { Role } from '../users/user.entity';

export interface JwtPayload {
  sub: string;
  email: string;
  roles: Role[];
}

// What JwtStrategy.validate() puts on req.user
export interface AuthUser {
  id: string;
  email: string;
  roles: Role[];
}

export type AuthenticatedRequest = Request & { user: AuthUser };

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}
