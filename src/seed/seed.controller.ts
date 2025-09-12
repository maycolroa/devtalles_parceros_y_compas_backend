import { Controller, Post, Delete, HttpCode, HttpStatus } from '@nestjs/common';

import { SeedService } from './seed.service';

@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async executeSeed(): Promise<{ message: string }> {
    const message = await this.seedService.executeSeed();
    return { message };
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  async cleanDatabase(): Promise<{ message: string }> {
    const message = await this.seedService.cleanAllData();
    return { message };
  }
}
