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

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      introspection: envs.nodeEnv !== PRODUCTION,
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
    TypeOrmModule.forRoot({
      type: 'postgres',
      // Esta lógica condicional ya estaba perfecta.
      ...(envs.nodeEnv === PRODUCTION
        ? {
            // Configuración para PRODUCCIÓN (NeonDB)
            url: envs.db.url,
            poolSize: 20,
            synchronize: false,
            logging: ['error'],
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
            // Configuración para DESARROLLO (Docker)
            host: envs.db.host,
            port: envs.db.port,
            username: envs.db.username,
            password: envs.db.password,
            database: envs.db.database,
            synchronize: true,
            logging: ['error', 'warn', 'info'],
            autoLoadEntities: true,
            // NO se necesita SSL aquí
          }),
      logger: 'advanced-console',
      // LÍNEA PROBLEMÁTICA ELIMINADA:
      // Se eliminó el bloque 'ssl' que estaba aquí fuera,
      // ya que forzaba la conexión segura en AMBOS entornos.
    }),

    UserModule,
    SeedModule,
    BlogPostsModule,
    DashboardModule,
  ],
})
export class AppModule implements OnModuleInit {
  private readonly logger = new Logger(AppModule.name);

  onModuleInit() {
    const dbInfo =
      envs.nodeEnv === PRODUCTION
        ? `Production DB (URL: ${envs.db.url?.slice(0, 30)}...)`
        : `Development DB (Host: ${envs.db.host}:${envs.db.port}, Database: ${envs.db.database})`;

    this.logger.log(`Database configuration: ${dbInfo}`);
    this.logger.log(`Environment: ${envs.nodeEnv}`);
  }
}
