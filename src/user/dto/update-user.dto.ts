import { 
  IsEmail, 
  IsString, 
  IsOptional, 
  IsBoolean, 
  IsArray,
  MinLength, 
  MaxLength, 
  Matches 
} from 'class-validator';

// DTO para validar datos de actualización de usuario
export class UpdateUserDto {
    // Email válido y opcional
    @IsOptional()
    @IsEmail()
    @IsString()
    email?: string;
    
    // Contraseña opcional con validaciones de seguridad
    @IsOptional()
    @IsString()
    @MinLength(6)
    @MaxLength(50)
    @Matches(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/, {
        message: 'La contraseña debe tener una mayúscula, una minúscula y un número',
    })
    password?: string;
    
    // Nombre completo opcional
    @IsOptional()
    @IsString()
    @MinLength(3)
    fullName?: string;

    // Estado activo/inactivo opcional
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    // Roles opcionales (array de strings)
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    roles?: string[];
}
