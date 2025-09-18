import { IsEmail, IsString, Matches, MaxLength, MinLength } from "class-validator";

// DTO para validar datos de creación de usuario
export class CreateUserDto {
    // Email válido y requerido
    @IsEmail()
    @IsString()
    email: string;
    
    // Contraseña con validaciones de seguridad
    @IsString()
    @MaxLength(50) // Máximo 50 caracteres
    @Matches(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/, {
        message: 'La contraseña debe tener una mayúscula, una minúscula y un número',
    })
    password: string;
    
    // Nombre completo con mínimo 3 caracteres
    @IsString()
    @MinLength(3)
    fullName: string;
}