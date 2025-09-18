// Importamos los decoradores y módulos necesarios de NestJS
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { BlogPostsModule } from './blog-posts/blog-posts.module';
import { SeedModule } from './seed/seed.module';
import { DashboardModule } from './dashboard/dashboard.module';

// Función de validación para variables de entorno
const validateConfig = () => {
  const requiredVars = ['DATABASE_URL', 'JWT_SECRET'];
  const missingVars = requiredVars.filter(variable => !process.env[variable]);

  if (missingVars.length > 0) {
    throw new Error(`❌ Variables de entorno faltantes: ${missingVars.join(', ')}`);
  }

  return {
    NODE_ENV: process.env.NODE_ENV || 'development',
    DATABASE_URL: process.env.DATABASE_URL,
    PORT: parseInt(process.env.PORT || '3000', 10),
    JWT_SECRET: process.env.JWT_SECRET,
  };
};

// Decorador que define esta clase como un módulo de NestJS
@Module({
  imports: [
    // ConfigModule.forRoot() permite leer variables de entorno desde el archivo .env
    ConfigModule.forRoot({
      isGlobal: true, // Hace que ConfigService esté disponible globalmente
      envFilePath: ['.env.local', '.env'], // Permite múltiples archivos .env
      load: [validateConfig], // Validación de configuración
      cache: true, // Cache para mejor rendimiento
    }),

    // Configuración de TypeORM para conectarse a la base de datos
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const isProduction = configService.get('NODE_ENV') === 'production';
        const isDevelopment = configService.get('NODE_ENV') === 'development';
        const databaseUrl = configService.get('DATABASE_URL');
        
        console.log(`🚀 Conectando a la base de datos en modo: ${isProduction ? 'PRODUCCIÓN' : 'DESARROLLO'}`);
        
        return {
          type: 'postgres' as const,
          
          // Usar DATABASE_URL (más seguro)
          url: databaseUrl,
          
          autoLoadEntities: true, // Carga automáticamente las entidades (modelos)
          synchronize: isDevelopment, // Solo sincronizar en desarrollo
          logging: false, // Desactivar todos los logs de SQL
          
          // Configuración SSL segura para Neon
          ssl: isProduction ? {
            rejectUnauthorized: true, // Verificar certificados en producción
          } : false,
          
          // Pool de conexiones optimizado para Neon
          poolSize: isProduction ? 20 : 5, // Más conexiones en producción
          connectionTimeoutMillis: 15000, // 15 segundos timeout
          idleTimeoutMillis: 30000, // 30 segundos idle
          maxQueryExecutionTime: 10000, // Timeout para queries lentas
          
          // Configuración adicional para mejor rendimiento
          // cache: {
          //   duration: 30000, // Cache queries por 30 segundos
          // },
          
          // Configuración de retry para conexiones fallidas
          retryAttempts: 3,
          retryDelay: 3000,
        };
      },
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