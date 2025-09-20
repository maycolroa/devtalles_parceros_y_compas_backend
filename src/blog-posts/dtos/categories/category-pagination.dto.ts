import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Transform, Type } from 'class-transformer';

import { PaginationDto } from '../../../common/dtos';

export class CategoryPaginationDto extends PaginationDto {
  @IsString()
  @Transform(({ value }) => value?.toLowerCase())
  @IsOptional()
  name?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  color?: number;
}
