import { Controller, Get } from '@nestjs/common';

import { DashboardService } from './dashboard.service';
import { DashboardPostStatsDto } from './dtos';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  async getStatistics(): Promise<DashboardPostStatsDto> {
    return this.dashboardService.getPostStatistics();
  }
}
