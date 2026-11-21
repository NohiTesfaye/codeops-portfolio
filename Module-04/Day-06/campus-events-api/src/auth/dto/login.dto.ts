import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'student@campus.edu' })
  @IsString() @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'S3cure-passw0rd' })
  @IsString() @IsNotEmpty()
  password: string;
}
