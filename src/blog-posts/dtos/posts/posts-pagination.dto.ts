import { Type, Transform } from 'class-transformer';
import {
  IsOptional,
  IsNumber,
  IsString,
  IsEnum,
  IsBoolean,
  IsIn,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

import { PaginationDto } from '../../../common/dtos';
import { PostStatus } from '../../enums';

export class PostsPaginationDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Search posts by title or excerpt',
    example: 'javascript tutorial',
    type: String,
  })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter posts by category ID',
    example: 1,
    type: Number,
  })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  categoryId?: number;

  @ApiPropertyOptional({
    description: 'Sort posts by field',
    example: 'createdAt',
    enum: ['createdAt', 'updatedAt', 'viewsCount', 'title', 'publishedAt'],
    default: 'createdAt',
  })
  @IsString()
  @IsIn(['createdAt', 'updatedAt', 'viewsCount', 'title', 'publishedAt'])
  @IsOptional()
  sortBy: string = 'createdAt';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'DESC',
    enum: ['ASC', 'DESC'],
    default: 'DESC',
  })
  @IsString()
  @IsIn(['ASC', 'DESC'])
  @IsOptional()
  sortOrder: 'ASC' | 'DESC' = 'DESC';

  @ApiPropertyOptional({
    description: 'Filter posts by publication status',
    enum: PostStatus,
    example: PostStatus.PUBLISHED,
  })
  @IsEnum(PostStatus)
  @IsOptional()
  status?: PostStatus;

  @ApiPropertyOptional({
    description: 'Filter featured posts only',
    example: true,
    type: Boolean,
  })
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  @IsOptional()
  isFeatured?: boolean;
}
