import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateLikeDto {
  @IsNumber()
  @Type(() => Number)
  postId: number;

  @IsOptional()
  @IsString()
  userId?: string; // ID del usuario (para usuarios registrados)

  @IsOptional()
  @IsString()
  ipAddress?: string; // IP del usuario anónimo

  @IsOptional()
  @IsString()
  userAgent?: string;

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean = true; // Por defecto es anónimo
}
