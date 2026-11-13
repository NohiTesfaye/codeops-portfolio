import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsISO8601, IsOptional, IsString, Max, Min } from 'class-validator';

export class FindEventsQueryDto {
  @IsOptional() @IsString()
  category?: string;

  @IsOptional() @IsString()
  location?: string;

  // Query values arrive as strings: convert 'true'/'false' to booleans
  @IsOptional()
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional() @IsIn(['eventDate', 'title'])
  sortBy?: 'eventDate' | 'title';

  @IsOptional() @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc';

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page: number = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
  limit: number = 5;

  // Stretch challenges
  @IsOptional() @IsString()
  search?: string;

  @IsOptional() @IsISO8601()
  dateFrom?: string;

  @IsOptional() @IsISO8601()
  dateTo?: string;
}
