import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  PostEntity,
  CategoryEntity,
  CommentEntity,
  LikeEntity,
} from '../blog-posts/entities';
import { SeedController } from './seed.controller';
import { SeedService } from './seed.service';
import { UserEntity } from '../user/entities';

/**
 * Seed Module - Handles database seeding and cleanup operations
 */
@Module({
  imports: [
    // Import all entities needed for seeding operations
    TypeOrmModule.forFeature([
      UserEntity,
      PostEntity,
      CategoryEntity,
      CommentEntity,
      LikeEntity,
    ]),
  ],
  controllers: [SeedController],
  providers: [SeedService],
})
export class SeedModule {}
