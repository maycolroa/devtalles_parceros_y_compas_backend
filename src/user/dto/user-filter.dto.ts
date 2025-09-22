import {
  IsOptional,
  IsString,
  IsBoolean,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

// DTO for filtering users in administrative queries
export class UserFilterDto {
  // Text search (name or email)
  @IsOptional()
  @IsString()
  search?: string;

  // Filter by specific role
  @IsOptional()
  @IsString()
  role?: string;

  // Filter by active/inactive status
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  isActive?: boolean;

  // Pagination - page number (minimum 1)
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  // Pagination - items per page (maximum 100)
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}
