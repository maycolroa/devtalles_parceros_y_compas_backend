import { Type } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsArray,
  IsBoolean,
  IsEnum,
  MaxLength,
  MinLength,
  IsNumber,
  IsUrl,
} from 'class-validator';

import { PostStatus } from '../../enums';

export class CreatePostDto {
  @IsString()
  @MinLength(5)
  @MaxLength(255)
  title: string;

  @IsString()
  content: string;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  excerpt?: string;

  @IsString()
  @IsUrl()
  @IsOptional()
  featuredImage?: string;

  @IsEnum(PostStatus)
  @IsOptional()
  status?: PostStatus = PostStatus.DRAFT;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean = false;

  @IsArray()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  @IsOptional()
  categoryIds?: number[];
}
