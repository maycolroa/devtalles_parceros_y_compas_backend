import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Transform, Type } from 'class-transformer';

import { PaginationDto } from '../../../common/dtos';

export class CategoryPaginationDto extends PaginationDto {
  @IsString()
  @IsOptional()
  @Transform(({ value }) => value?.toLowerCase())
  name?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  color?: number;
}
