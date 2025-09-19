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

// DTO para crear usuarios desde panel administrativo
export class AdminCreateUserDto {
    // Email válido y requerido
    @IsEmail()
    @IsString()
    email: string;
    
    // Contraseña con validaciones de seguridad
    @IsString()
    @MinLength(6)
    @MaxLength(50)
    @Matches(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/, {
        message: 'La contraseña debe tener una mayúscula, una minúscula y un número',
    })
    password: string;
    
    // Nombre completo con mínimo 3 caracteres
    @IsString()
    @MinLength(3)
    fullName: string;

    // Estado activo/inactivo (opcional, por defecto true)
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    // Roles (opcional, por defecto ['user'])
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    roles?: string[];
}
