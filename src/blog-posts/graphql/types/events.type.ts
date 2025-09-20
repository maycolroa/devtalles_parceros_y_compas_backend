import { ObjectType, Field, ID, Int } from '@nestjs/graphql';

@ObjectType()
export class PostLikedEvent {
  @Field(() => ID)
  postId: number;

  @Field(() => Int)
  totalLikes: number;
}

@ObjectType()
export class PostUnlikedEvent {
  @Field(() => ID)
  postId: number;

  @Field(() => Int)
  totalLikes: number;
}
