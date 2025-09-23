import { Controller, Get } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
} from '@nestjs/swagger';

import { DashboardService } from './dashboard.service';
import { DashboardPostStatsDto } from './dtos';

/**
 * Dashboard Controller - Handles dashboard analytics endpoints
 */
@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @ApiOperation({
    summary: 'Get blog statistics',
    description: `
      Retrieves comprehensive blog analytics and statistics including:
      - Total posts count and status breakdown
      - Top users by post count
      - Temporal statistics (today, this week, this month)
      - Engagement metrics (most commented and liked posts)
      - Overall likes and comments count
      
      This endpoint provides all the data needed for dashboard visualizations and analytics.
    `,
  })
  @ApiOkResponse({
    description: 'Statistics retrieved successfully',
    type: DashboardPostStatsDto,
    schema: {
      example: {
        totalPosts: 150,
        postsByStatus: {
          draft: 25,
          published: 125,
        },
        postsByUser: [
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
        temporalStats: {
          thisMonth: 45,
          thisWeek: 12,
          today: 3,
        },
        engagementStats: {
          mostCommentedPosts: [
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
          mostLikedPosts: [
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
        },
        likesCount: 2543,
        commentsCount: 1287,
      },
    },
  })
  @ApiBearerAuth('JWT-auth')
  @ApiUnauthorizedResponse({
    description: 'Authentication required',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Unauthorized' },
        error: { type: 'string', example: 'Unauthorized' },
      },
    },
  })
  @ApiForbiddenResponse({
    description: 'Admin access required',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 403 },
        message: {
          type: 'string',
          example: 'Admin privileges required to access dashboard statistics',
        },
        error: { type: 'string', example: 'Forbidden' },
      },
    },
  })
  @ApiInternalServerErrorResponse({
    description: 'Internal server error while retrieving statistics',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 500 },
        message: {
          type: 'string',
          example: 'Error retrieving dashboard statistics',
        },
        error: { type: 'string', example: 'Internal Server Error' },
      },
    },
  })
  async getStatistics(): Promise<DashboardPostStatsDto> {
    return this.dashboardService.getPostStatistics();
  }
}
