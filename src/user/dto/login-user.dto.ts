import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

// DTO for validating login data
export class LoginUserDto {
  // Valid and required email
  @IsString()
  @IsEmail()
  email: string;

  // Password with security validations
  @IsString()
  @MinLength(6) // Minimum 6 characters
  @MaxLength(50) // Maximum 50 characters
  @Matches(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'La contraseña debe tener una mayúscula, una minúscula y un número',
  })
  password: string;
}
