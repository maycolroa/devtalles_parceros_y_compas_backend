import { IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

import { PaginationDto } from '../../../common/dtos';

export class CategoryPaginationDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Filter categories by name (case insensitive)',
    example: 'technology',
    type: String,
  })
  @IsString()
  @Transform(({ value }) => value?.toLowerCase())
  @IsOptional()
  name?: string;
}
