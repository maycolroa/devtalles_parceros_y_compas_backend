import { IsEmail, IsString, Matches, MaxLength, MinLength } from "class-validator";

// DTO para validar datos de inicio de sesión
export class LoginUserDto {
    // Email válido y requerido
    @IsString()
    @IsEmail()
    email: string;
    
    // Contraseña con validaciones de seguridad
    @IsString()
    @MinLength(6) // Mínimo 6 caracteres
    @MaxLength(50) // Máximo 50 caracteres
    @Matches(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/, {
        message: 'La contraseña debe tener una mayúscula, una minúscula y un número',
    })
    password: string;
}