import { IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

import { PaginationDto } from '../../../common/dtos';

export class CategoryPaginationDto extends PaginationDto {
  @IsString()
  @Transform(({ value }) => value?.toLowerCase())
  @IsOptional()
  name?: string;
}
