import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Entidad que mapea a la tabla 'users' en la base de datos
@Entity('users')
export class User {
    // Clave primaria generada automáticamente como UUID
    @PrimaryGeneratedColumn('uuid')
    id: string;

    // Email único del usuario
    @Column('text', { unique: true })
    email: string;

    // Contraseña encriptada (opcional para consultas)
    @Column('text')
    password?: string;

    // Nombre completo del usuario
    @Column('text')
    fullName: string;

    // Estado activo/inactivo del usuario (por defecto activo)
    @Column('bool', { default: true })
    isActive: boolean;

    // Roles del usuario (array con rol 'user' por defecto)
    @Column('text', { array: true, default: ['user'] })
    roles: string[];
}