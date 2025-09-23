import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import {
  PostEntity,
  CategoryEntity,
  CommentEntity,
  LikeEntity,
} from '../blog-posts/entities';

/**
 * Dashboard Module - Handles analytics and dashboard functionality
 */
@Module({
  imports: [
    // Import blog entities for dashboard statistics
    TypeOrmModule.forFeature([
      PostEntity,
      CategoryEntity,
      CommentEntity,
      LikeEntity,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService], // Export service for use in other modules
})
export class DashboardModule {}
