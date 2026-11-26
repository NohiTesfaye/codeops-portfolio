import { SetMetadata } from '@nestjs/common';
import type { Role } from '../users/user.entity';

export const ROLES_KEY = 'roles';

// Coarse role check for routes that don't target one specific resource (e.g. create).
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
