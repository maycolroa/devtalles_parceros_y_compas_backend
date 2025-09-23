import { Controller, Post, Delete, HttpCode, HttpStatus } from '@nestjs/common';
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

import { SeedService } from './seed.service';

/**
 * Seed Controller - Handles database seeding and cleanup operations
 */
@ApiTags('Seed')
@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Post()
  @ApiOperation({
    summary: 'Execute database seeding',
    description: `
      Populates the database with initial sample data including:
      
      **Data Created:**
      - Sample users with different roles (admin, author, regular users)
      - Blog categories with proper slugs and colors
      - Blog posts with realistic content and metadata
      - Comments from various users on different posts
      - Likes (both authenticated and anonymous)
      
      **Process:**
      1. Cleans existing data to avoid conflicts
      2. Creates users with encrypted passwords
      3. Sets up blog categories
      4. Generates posts with random authors and categories
      5. Adds realistic comments and likes
      
      **⚠️ Warning:** This operation will clean all existing data before seeding.
      
      **Recommended for:** Development, testing, and demo environments.
    `,
  })
  @ApiOkResponse({
    description: 'Database seeded successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Seed executed successfully',
        },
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
          example: 'Admin privileges required to execute seeding operations',
        },
        error: { type: 'string', example: 'Forbidden' },
      },
    },
  })
  @ApiInternalServerErrorResponse({
    description: 'Error during seeding process',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error executing the seed' },
        error: { type: 'string', example: 'Internal Server Error' },
      },
    },
  })
  @HttpCode(HttpStatus.OK)
  async executeSeed(): Promise<{ message: string }> {
    const message = await this.seedService.executeSeed();
    return { message };
  }

  @Delete()
  @ApiOperation({
    summary: 'Clean database',
    description: `
      Removes all data from the database in the correct order to respect foreign key constraints.
      
      **Deletion Order:**
      1. Likes (no dependencies)
      2. Comments (depends on users and posts)
      3. Posts (depends on categories and users)
      4. Categories (posts depend on these)
      5. Users (posts and comments depend on these)
      
      **⚠️ DANGER:** This operation is irreversible and will permanently delete ALL data.
      
      **Use Cases:**
      - Preparing for fresh seeding
      - Resetting development environment
      - Cleaning test data
      
      **Recommended:** Always backup production data before using this endpoint.
    `,
  })
  @ApiOkResponse({
    description: 'Database cleaned successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Database cleaned successfully',
        },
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
          example: 'Admin privileges required to clean database',
        },
        error: { type: 'string', example: 'Forbidden' },
      },
    },
  })
  @ApiInternalServerErrorResponse({
    description: 'Error during database cleanup',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error cleaning database' },
        error: { type: 'string', example: 'Internal Server Error' },
      },
    },
  })
  @HttpCode(HttpStatus.OK)
  async cleanDatabase(): Promise<{ message: string }> {
    const message = await this.seedService.cleanAllData();
    return { message };
  }
}
