import { IsBoolean, IsISO8601, IsNotEmpty, IsOptional, IsString } from 'class-validator';

// Every field is optional. There is deliberately NO organizerId here:
// forbidNonWhitelisted rejects it with 400, so ownership can't be changed via the body.
export class UpdateEventDto {
  @IsOptional() @IsString() @IsNotEmpty()
  title?: string;

  @IsOptional() @IsString() @IsNotEmpty()
  description?: string;

  @IsOptional() @IsString() @IsNotEmpty()
  location?: string;

  @IsOptional() @IsISO8601()
  eventDate?: string;

  @IsOptional() @IsString() @IsNotEmpty()
  category?: string;

  @IsOptional() @IsBoolean()
  isPublished?: boolean;
}
