import { IsISO8601, IsNotEmpty, IsOptional, IsString } from 'class-validator';

// All optional. No id / eventId: a session can't be moved to another event through the body.
export class UpdateSessionDto {
  @IsOptional() @IsString() @IsNotEmpty()
  title?: string;

  @IsOptional() @IsISO8601()
  startsAt?: string;

  @IsOptional() @IsISO8601()
  endsAt?: string;

  @IsOptional() @IsString() @IsNotEmpty()
  room?: string;
}
