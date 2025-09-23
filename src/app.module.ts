import { Module, OnModuleInit, Logger } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { join } from 'path';

import { UserModule } from './user/user.module';
import { BlogPostsModule } from './blog-posts/blog-posts.module';
import { SeedModule } from './seed/seed.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { envs, PRODUCTION } from './configs';

/**
 * App Module - Main application module with GraphQL, database, and Swagger configuration
 *
 * This module configures:
 * - GraphQL with Apollo Server
 * - TypeORM database connection (PostgreSQL)
 * - Feature modules (Users, Blog, Dashboard, etc.)
 * - Environment-specific configurations
 *
 * Swagger documentation is configured in main.ts bootstrap function
 */
@Module({
  imports: [
    // GraphQL configuration with Apollo Server
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      introspection: envs.nodeEnv !== PRODUCTION, // Enable introspection in non-production
      subscriptions: {
        'graphql-ws': true,
        'subscriptions-transport-ws': true,
      },
      context: ({ req, connection }) => {
        // For HTTP queries/mutations
        if (req) {
          return { req };
        }
        // For WebSocket subscriptions
        if (connection) {
          return { req: connection.context };
        }
      },
    }),

    // TypeORM database configuration with environment-specific settings
    TypeOrmModule.forRoot({
      type: 'postgres',
      // Esta lógica condicional ya estaba perfecta.
      ...(envs.nodeEnv === PRODUCTION
        ? {
<<<<<<< HEAD
            // Configuración para PRODUCCIÓN (NeonDB)
=======
            // Production database configuration
>>>>>>> b326a5d4e0b15c4dc8e870bf1c7e6bd737f6cee1
            url: envs.db.url,
            poolSize: 20,
            synchronize: false, // Never use synchronize in production
            logging: ['error'], // Minimal logging in production
            autoLoadEntities: true,
            ssl: {
              rejectUnauthorized: true,
            },
            connectionTimeoutMillis: 15000,
            idleTimeoutMillis: 30000,
            maxQueryExecutionTime: 10000,
            retryDelay: 3000,
            retryAttempts: 3,
          }
        : {
<<<<<<< HEAD
            // Configuración para DESARROLLO (Docker)
=======
            // Development database configuration
>>>>>>> b326a5d4e0b15c4dc8e870bf1c7e6bd737f6cee1
            host: envs.db.host,
            port: envs.db.port,
            username: envs.db.username,
            password: envs.db.password,
            database: envs.db.database,
            synchronize: true, // Auto-sync schema in development
            logging: ['error', 'warn', 'info'], // Verbose logging in development
            autoLoadEntities: true,
            // NO se necesita SSL aquí
          }),
      logger: 'advanced-console',
      // LÍNEA PROBLEMÁTICA ELIMINADA:
      // Se eliminó el bloque 'ssl' que estaba aquí fuera,
      // ya que forzaba la conexión segura en AMBOS entornos.
    }),

    // Feature modules
    UserModule, // User management, authentication, and Discord OAuth
    SeedModule, // Database seeding utilities
    BlogPostsModule, // Blog posts management
    DashboardModule, // Dashboard and analytics
  ],
})
export class AppModule implements OnModuleInit {
  private readonly logger = new Logger(AppModule.name);

  /**
   * Log database configuration on module initialization
   * Provides visibility into which database configuration is being used
   */
  onModuleInit() {
    const dbInfo =
      envs.nodeEnv === PRODUCTION
        ? `Production DB (URL: ${envs.db.url?.slice(0, 30)}...)`
        : `Development DB (Host: ${envs.db.host}:${envs.db.port}, Database: ${envs.db.database})`;

    this.logger.log(`🗄️  Database configuration: ${dbInfo}`);
    this.logger.log(`🌍 Environment: ${envs.nodeEnv}`);
    this.logger.log(
      `📊 GraphQL introspection: ${envs.nodeEnv !== PRODUCTION ? 'enabled' : 'disabled'}`,
    );
  }
}
