// Day 62 role mapping: the old `user` role is now STUDENT (the registration default).
// ADMIN and ORGANIZER can only be assigned by seeding / an admin, never by self-registration.
export enum Role {
  Student = 'student',
  Organizer = 'organizer',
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
