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
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// DTO for creating users from administrative panel
export class AdminCreateUserDto {
  @ApiProperty({
    description: 'User email address (must be unique)',
    example: 'jane.admin@example.com',
  })
  @IsEmail()
  @IsString()
  email: string;

  @ApiProperty({
    description: 'User password (must contain uppercase, lowercase and number)',
    example: 'AdminPassword123',
  })
  @IsString()
  @MinLength(6)
  @MaxLength(50)
  @Matches(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'La contraseña debe tener una mayúscula, una minúscula y un número',
  })
  password: string;

  @ApiProperty({
    description: 'User full name',
    example: 'Jane Administrator',
  })
  @IsString()
  @MinLength(3)
  fullName: string;

  @ApiPropertyOptional({
    description: 'User active status (defaults to true)',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'User roles (defaults to ["user"])',
    example: ['user', 'admin'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  roles?: string[];
}
