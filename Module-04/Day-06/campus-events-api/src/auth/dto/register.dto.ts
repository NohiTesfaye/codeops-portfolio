import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'student@campus.edu' })
  @IsEmail()
  email: string;

  @ApiProperty({ minLength: 8, example: 'S3cure-passw0rd' })
  @IsString() @MinLength(8) @MaxLength(128)
  password: string;
}
