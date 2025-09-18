// Importamos los decoradores y módulos necesarios de NestJS
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';

import { BlogPostsModule } from './blog-posts/blog-posts.module';
import { SeedModule } from './seed/seed.module';
import { DashboardModule } from './dashboard/dashboard.module';

// Decorador que define esta clase como un módulo de NestJS
@Module({
  imports: [
    // ConfigModule.forRoot() permite leer variables de entorno desde el archivo .env
    ConfigModule.forRoot(),

    // Configuración de TypeORM para conectarse a la base de datos
    TypeOrmModule.forRoot({
      type: 'postgres', // Tipo de base de datos (PostgreSQL)
      host: process.env.DB_HOST!, // Dirección del servidor de BD (ej: localhost)
      port: parseInt(process.env.DB_PORT!), // Puerto de conexión (ej: 5432)
      database: process.env.DB_NAME!, // Nombre de la base de datos
      username: process.env.DB_USERNAME!, // Usuario para conectarse a la BD
      password: process.env.DB_PASSWORD!, // Contraseña del usuario de la BD
      autoLoadEntities: true, // Carga automáticamente las entidades (modelos)
      synchronize: true, // Sincroniza automáticamente el esquema de BD (solo desarrollo)
      logging: false, // Desactiva logs SQL en producción
    }),
    // Importación de otros módulos de la aplicación
    UserModule,
    SeedModule,
    BlogPostsModule,
    DashboardModule,

  ],
})
// Clase principal del módulo de la aplicación
export class AppModule {}
