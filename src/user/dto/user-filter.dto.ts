import { IsOptional, IsString, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';

import { PaginationDto } from '../../common/dtos';

export class UserFilterDto extends PaginationDto {
  // Búsqueda por texto (nombre o email)
  @IsOptional()
  @IsString()
  search?: string;

  // Filtro por rol específico
  @IsOptional()
  @IsString()
  role?: string;

  // Filtro por estado activo/inactivo
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  isActive?: boolean;
}
