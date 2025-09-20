import { Resolver, Query, Subscription } from '@nestjs/graphql';
import { Injectable } from '@nestjs/common';

import { PostLikeEvent } from '../types';
import { PubSubService } from '../pubsub.service';

@Resolver()
@Injectable()
export class PostsResolver {
  constructor(private readonly pubSubService: PubSubService) {}

  @Query(() => String, { name: 'subscriptionsReady' })
  subscriptionsReady(): string {
    return 'GraphQL subscriptions are ready for like/unlike notifications';
  }

  @Subscription(() => PostLikeEvent, { name: 'postLiked' })
  postLiked() {
    return this.pubSubService.asyncIterator('POST_LIKED');
  }

  @Subscription(() => PostLikeEvent, { name: 'postUnliked' })
  postUnliked() {
    return this.pubSubService.asyncIterator('POST_UNLIKED');
  }
}
