import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

// Entity that maps to 'users' table in database
@Entity('users')
export class UserEntity {
  @ApiProperty({
    description: 'Unique user identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'User email address (unique)',
    example: 'john.doe@example.com',
  })
  @Column('text', { unique: true })
  email: string;

  @ApiProperty({
    description: 'Encrypted user password',
    example: '$2b$10$...',
  })
  @Column('text')
  password?: string;

  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
  })
  @Column('text')
  fullName: string;

  @ApiProperty({
    description: 'User active/inactive status',
    example: true,
  })
  @Column('bool', { default: true })
  isActive: boolean;

  @ApiProperty({
    description: 'User roles (array of role names)',
    example: ['user', 'admin'],
    type: [String],
  })
  @Column('text', { array: true, default: ['user'] })
  roles: string[];
}
