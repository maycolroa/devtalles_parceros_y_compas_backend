import { Type, Transform } from 'class-transformer';
import {
  IsOptional,
  IsNumber,
  IsString,
  IsEnum,
  IsBoolean,
  IsIn,
} from 'class-validator';

import { PaginationDto } from '../../../common/dtos';
import { PostStatus } from '../../entities';

export class PostsPaginatioDto extends PaginationDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  categoryId?: number;

  @IsOptional()
  @IsString()
  @IsIn(['createdAt', 'updatedAt', 'viewsCount', 'title', 'publishedAt'])
  sortBy?: string = 'createdAt';

  @IsOptional()
  @IsString()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';

  // ---------------
  // Fields
  // ---------------
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  isFeatured?: boolean;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  authorId?: number;
}
