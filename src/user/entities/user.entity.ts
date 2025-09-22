import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Entity that maps to 'users' table in database
@Entity('users')
export class UserEntity {
  // Auto-generated primary key as UUID
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Unique user email
  @Column('text', { unique: true })
  email: string;

  // Encrypted password (optional for queries)
  @Column('text')
  password?: string;

  // User full name
  @Column('text')
  fullName: string;

  // User active/inactive status (default active)
  @Column('bool', { default: true })
  isActive: boolean;

  // User roles (array with 'user' role as default)
  @Column('text', { array: true, default: ['user'] })
  roles: string[];
}
