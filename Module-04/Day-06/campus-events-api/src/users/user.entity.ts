export enum Role {
  User = 'user',
  Admin = 'admin',
}

export interface User {
  id: string;
  email: string;
  passwordHash: string; // argon2 hash, never the password
  roles: Role[];
  refreshHash: string | null; // argon2 hash of the current refresh token
  createdAt: Date;
}
