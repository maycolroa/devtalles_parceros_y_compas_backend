import {
  IsString,
  IsNumber,
  IsOptional,
  IsBoolean,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateLikeDto {
  @IsNumber()
  @Type(() => Number)
  postId: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  user?: string; // Nombre del usuario (para usuarios registrados)

  @IsOptional()
  @IsString()
  ipAddress?: string; // IP del usuario anónimo

  @IsOptional()
  @IsString()
  userAgent?: string; // Información del navegador

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean = true; // Por defecto es anónimo
}
