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

// DTO for validating user update data
export class UpdateUserDto {
  // Valid and optional email
  @IsOptional()
  @IsEmail()
  @IsString()
  email?: string;

  // Optional password with security validations
  @IsOptional()
  @IsString()
  @MinLength(6)
  @MaxLength(50)
  @Matches(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'La contraseña debe tener una mayúscula, una minúscula y un número',
  })
  password?: string;

  // Optional full name
  @IsOptional()
  @IsString()
  @MinLength(3)
  fullName?: string;

  // Optional active/inactive status
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  // Optional roles (array of strings)
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  roles?: string[];
}
