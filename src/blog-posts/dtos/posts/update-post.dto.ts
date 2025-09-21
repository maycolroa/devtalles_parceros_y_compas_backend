import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

import { CreatePostDto } from './create-post.dto';
import { Type } from 'class-transformer';

export class UpdatePostDto extends PartialType(CreatePostDto) {
  @IsString()
  @MaxLength(500)
  @IsOptional()
  slug?: string;

  @IsOptional()
  @Type(() => Date)
  publishedAt?: Date;
}
