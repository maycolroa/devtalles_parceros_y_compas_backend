import { Controller, Post, Delete, HttpCode, HttpStatus } from '@nestjs/common';

import { SeedService } from './seed.service';

/**
 * Seed Controller - Handles database seeding and cleanup operations
 */
@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  // Execute database seeding with initial data
  @Post()
  @HttpCode(HttpStatus.OK)
  async executeSeed(): Promise<{ message: string }> {
    const message = await this.seedService.executeSeed();
    return { message };
  }

  // Clean all data from database
  @Delete()
  @HttpCode(HttpStatus.OK)
  async cleanDatabase(): Promise<{ message: string }> {
    const message = await this.seedService.cleanAllData();
    return { message };
  }
}
