import { ObjectType, Field, ID, Int } from '@nestjs/graphql';

@ObjectType()
export class PostLikeEvent {
  @Field(() => ID)
  postId: number;

  @Field(() => Int)
  totalLikes: number;
}
