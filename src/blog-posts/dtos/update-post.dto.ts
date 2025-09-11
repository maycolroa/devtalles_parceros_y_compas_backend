import {
  IsString,
  IsOptional,
  IsArray,
  IsBoolean,
  IsUrl,
  IsEnum,
  MaxLength,
  MinLength,
  IsNumber,
  Min,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PostStatus } from '../entities/post-status.enum';

export class UpdatePostDto {
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(280)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'slug must contain only lowercase letters, numbers, and hyphens',
  })
  slug?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  excerpt?: string; // Cambio de description a excerpt

  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  featuredImage?: string; // Cambio de thumbnailUrl a featuredImage

  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus; // Cambio de isPublished a status

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean; // Nuevo campo para posts destacados

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  authorId?: number; // Nuevo campo para el autor

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  categoryIds?: number[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  viewsCount?: number; // Cambio de viewCount a viewsCount
}
