import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserModule } from './user/user.module';
import { BlogPostsModule } from './blog-posts/blog-posts.module';
import { SeedModule } from './seed/seed.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { envs, PRODUCTION } from './configs';

console.log('envs.nodeEnv:', envs.nodeEnv);

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      ...(envs.nodeEnv === PRODUCTION
        ? {
            url: envs.db.url,
            poolSize: 20,
            synchronize: false,
            logging: false,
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
            host: envs.db.host,
            port: envs.db.port,
            username: envs.db.username,
            password: envs.db.password,
            database: envs.db.database,
            synchronize: true,
            logging: false,
            autoLoadEntities: true,
          }),
    }),
    SeedModule,
    UserModule,
    BlogPostsModule,
    DashboardModule,
  ],
})
export class AppModule {}
