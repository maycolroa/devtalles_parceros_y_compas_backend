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
 * App Module - Main application module with GraphQL and database configuration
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
      ...(envs.nodeEnv === PRODUCTION
        ? {
            // Production database configuration
            url: envs.db.url,
            poolSize: 20,
            synchronize: false,
            logging: ['error'],
            autoLoadEntities: true,
            ssl: {
              rejectUnauthorized: true,
            },
            connectionTimeoutMillis: 15000, // 15 seconds
            idleTimeoutMillis: 30000, // 30 seconds
            maxQueryExecutionTime: 10000, // 10 seconds
            retryDelay: 3000, // 3 seconds
            retryAttempts: 3,
          }
        : {
            // Development database configuration
            host: envs.db.host,
            port: envs.db.port,
            username: envs.db.username,
            password: envs.db.password,
            database: envs.db.database,
            synchronize: true,
            logging: ['error', 'warn', 'info'],
            autoLoadEntities: true,
          }),
      logger: 'advanced-console',
      ssl: {
        rejectUnauthorized: false,
      },
    }),

    // Feature modules
    UserModule,
    SeedModule,
    BlogPostsModule,
    DashboardModule,
  ],
})
export class AppModule implements OnModuleInit {
  private readonly logger = new Logger(AppModule.name);

  // Log database configuration on module initialization
  onModuleInit() {
    const dbInfo =
      envs.nodeEnv === PRODUCTION
        ? `Production DB (URL: ${envs.db.url?.slice(0, 30)}...)`
        : `Development DB (Host: ${envs.db.host}:${envs.db.port}, Database: ${envs.db.database})`;

    this.logger.log(`Database configuration: ${dbInfo}`);
    this.logger.log(`Environment: ${envs.nodeEnv}`);
  }
}
