import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

// DTO for validating user creation data
export class CreateUserDto {
  // Valid and required email
  @IsEmail()
  @IsString()
  email: string;

  // Password with security validations
  @IsString()
  @MaxLength(50) // Maximum 50 characters
  @Matches(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'La contraseña debe tener una mayúscula, una minúscula y un número',
  })
  password: string;

  // Full name with minimum 3 characters
  @IsString()
  @MinLength(3)
  fullName: string;
}
