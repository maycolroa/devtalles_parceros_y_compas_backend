import {
  IsEmail,
  IsString,
  IsOptional,
  IsBoolean,
  IsArray,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';

// DTO for creating users from administrative panel
export class AdminCreateUserDto {
  // Valid and required email
  @IsEmail()
  @IsString()
  email: string;

  // Password with security validations
  @IsString()
  @MinLength(6)
  @MaxLength(50)
  @Matches(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'La contraseña debe tener una mayúscula, una minúscula y un número',
  })
  password: string;

  // Full name with minimum 3 characters
  @IsString()
  @MinLength(3)
  fullName: string;

  // Active/inactive status (optional, default true)
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  // User roles (optional, default ['user'])
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  roles?: string[];
}
