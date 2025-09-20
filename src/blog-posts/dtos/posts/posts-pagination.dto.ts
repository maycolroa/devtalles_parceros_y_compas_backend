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
import { PostStatus } from '../../enums';

export class PostsPaginationDto extends PaginationDto {
  @IsString()
  @IsOptional()
  search?: string;

  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  categoryId?: number;

  @IsString()
  @IsIn(['createdAt', 'updatedAt', 'viewsCount', 'title', 'publishedAt'])
  @IsOptional()
  sortBy: string = 'publishedAt';

  @IsString()
  @IsIn(['ASC', 'DESC'])
  @IsOptional()
  sortOrder: 'ASC' | 'DESC' = 'DESC';

  @IsEnum(PostStatus)
  @IsOptional()
  status?: PostStatus;

  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  @IsOptional()
  isFeatured?: boolean;
}
