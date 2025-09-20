import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BlogPostsController } from './blog-posts.controller';
import { BlogPostsService } from './blog-posts.service';
import {
  PostEntity,
  CategoryEntity,
  CommentEntity,
  LikeEntity,
} from './entities';
import { UserEntity } from '../user/entities/user.entity';
import { UserModule } from '../user/user.module';
import { PostsResolver } from './graphql/resolvers';
import { PubSubService } from './graphql/pubsub.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PostEntity,
      CategoryEntity,
      CommentEntity,
      LikeEntity,
      UserEntity,
    ]),
    UserModule,
  ],
  controllers: [BlogPostsController],
  providers: [BlogPostsService, PostsResolver, PubSubService],
  exports: [BlogPostsService],
})
export class BlogPostsModule {}
