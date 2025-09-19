import { IsOptional, IsString, IsBoolean, IsNumber, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';

// DTO para filtrar usuarios en consultas administrativas
export class UserFilterDto {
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

    // Paginación - número de página (mínimo 1)
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    page?: number = 1;

    // Paginación - elementos por página (máximo 100)
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    @Max(100)
    limit?: number = 10;
}
