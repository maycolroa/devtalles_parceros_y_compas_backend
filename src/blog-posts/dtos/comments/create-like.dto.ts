import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateLikeDto {
  @IsNumber()
  @Type(() => Number)
  postId: number;

  @IsString()
  @IsOptional()
  userId?: string;

  @IsString()
  @IsOptional()
  ipAddress?: string;

  @IsString()
  @IsOptional()
  userAgent?: string;

  @IsBoolean()
  @IsOptional()
  isAnonymous?: boolean = true;
}
