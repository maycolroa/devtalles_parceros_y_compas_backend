import { ApiProperty } from '@nestjs/swagger';

/**
 * Data transfer object for blog post statistics
 */
export class PostsByStatusDto {
  @ApiProperty({
    description: 'Number of draft posts',
    example: 25,
    minimum: 0,
  })
  draft: number;

  @ApiProperty({
    description: 'Number of published posts',
    example: 125,
    minimum: 0,
  })
  published: number;
}

/**
 * Data transfer object for user post statistics
 */
export class UserPostStatsDto {
  @ApiProperty({
    description: 'User unique identifier',
    example: 1,
  })
  userId: number;

  @ApiProperty({
    description: 'Username of the author',
    example: 'johndoe',
  })
  username: string;

  @ApiProperty({
    description: 'Number of posts created by this user',
    example: 15,
    minimum: 0,
  })
  postCount: number;
}

/**
 * Data transfer object for temporal statistics
 */
export class TemporalStatsDto {
  @ApiProperty({
    description: 'Posts created this month',
    example: 45,
    minimum: 0,
  })
  thisMonth: number;

  @ApiProperty({
    description: 'Posts created this week',
    example: 12,
    minimum: 0,
  })
  thisWeek: number;

  @ApiProperty({
    description: 'Posts created today',
    example: 3,
    minimum: 0,
  })
  today: number;
}

/**
 * Data transfer object for most commented posts
 */
export class MostCommentedPostDto {
  @ApiProperty({
    description: 'Post unique identifier',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Post title',
    example: 'How to Build REST APIs with NestJS',
  })
  title: string;

  @ApiProperty({
    description: 'Number of comments on this post',
    example: 25,
    minimum: 0,
  })
  commentCount: number;
}

/**
 * Data transfer object for most liked posts
 */
export class MostLikedPostDto {
  @ApiProperty({
    description: 'Post unique identifier',
    example: 2,
  })
  id: number;

  @ApiProperty({
    description: 'Post title',
    example: 'The Future of Web Development',
  })
  title: string;

  @ApiProperty({
    description: 'Number of likes on this post',
    example: 150,
    minimum: 0,
  })
  likeCount: number;
}

/**
 * Data transfer object for engagement statistics
 */
export class EngagementStatsDto {
  @ApiProperty({
    description: 'Top 5 most commented posts',
    type: [MostCommentedPostDto],
    example: [
      {
        id: 1,
        title: 'How to Build REST APIs with NestJS',
        commentCount: 25,
      },
      {
        id: 2,
        title: 'Understanding TypeScript Decorators',
        commentCount: 18,
      },
    ],
  })
  mostCommentedPosts: MostCommentedPostDto[];

  @ApiProperty({
    description: 'Top 5 most liked posts',
    type: [MostLikedPostDto],
    example: [
      {
        id: 3,
        title: 'The Future of Web Development',
        likeCount: 150,
      },
      {
        id: 4,
        title: 'Microservices vs Monoliths',
        likeCount: 142,
      },
    ],
  })
  mostLikedPosts: MostLikedPostDto[];
}

/**
 * Main dashboard statistics data transfer object
 */
export class DashboardPostStatsDto {
  @ApiProperty({
    description: 'Total number of active posts in the system',
    example: 150,
    minimum: 0,
  })
  totalPosts: number;

  @ApiProperty({
    description: 'Posts count breakdown by publication status',
    type: PostsByStatusDto,
  })
  postsByStatus: PostsByStatusDto;

  @ApiProperty({
    description: 'Top 10 users ranked by number of posts created',
    type: [UserPostStatsDto],
    maxItems: 10,
  })
  postsByUser: UserPostStatsDto[];

  @ApiProperty({
    description: 'Posts creation statistics for different time periods',
    type: TemporalStatsDto,
  })
  temporalStats: TemporalStatsDto;

  @ApiProperty({
    description: 'Community engagement metrics for posts',
    type: EngagementStatsDto,
  })
  engagementStats: EngagementStatsDto;

  @ApiProperty({
    description: 'Total number of likes across all active posts',
    example: 2543,
    minimum: 0,
  })
  likesCount: number;

  @ApiProperty({
    description: 'Total number of active comments across all posts',
    example: 1287,
    minimum: 0,
  })
  commentsCount: number;
}
