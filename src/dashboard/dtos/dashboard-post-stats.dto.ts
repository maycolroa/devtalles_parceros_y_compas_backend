import { ApiProperty } from '@nestjs/swagger';

export class DashboardPostStatsDto {
  @ApiProperty({
    description: 'Total number of posts in the system',
    example: 150,
  })
  totalPosts: number;

  @ApiProperty({
    description: 'Posts count by status',
    example: {
      draft: 25,
      published: 125,
    },
  })
  postsByStatus: {
    draft: number;
    published: number;
  };

  @ApiProperty({
    description: 'Top 10 users by post count',
    type: [Object],
    example: [
      {
        userId: 1,
        username: 'johndoe',
        postCount: 15,
      },
      {
        userId: 2,
        username: 'janedoe',
        postCount: 12,
      },
    ],
  })
  postsByUser: Array<{
    userId: number;
    username: string;
    postCount: number;
  }>;

  @ApiProperty({
    description: 'Temporal statistics',
    example: {
      thisMonth: 45,
      thisWeek: 12,
      today: 3,
    },
  })
  temporalStats: {
    thisMonth: number;
    thisWeek: number;
    today: number;
  };

  @ApiProperty({
    description: 'Engagement statistics',
    type: Object,
    example: {
      mostCommentedPosts: [
        {
          id: 1,
          title: 'Popular Post Title',
          commentCount: 25,
        },
      ],
      mostLikedPosts: [
        {
          id: 2,
          title: 'Viral Post Title',
          likeCount: 150,
        },
      ],
    },
  })
  engagementStats: {
    mostCommentedPosts: Array<{
      id: number;
      title: string;
      commentCount: number;
    }>;
    mostLikedPosts: Array<{
      id: number;
      title: string;
      likeCount: number;
    }>;
  };

  @ApiProperty({
    description: 'Total number of likes across all posts',
    example: 2543,
  })
  likesCount: number;

  @ApiProperty({
    description: 'Total number of active comments across all posts',
    example: 1287,
  })
  commentsCount: number;
}
