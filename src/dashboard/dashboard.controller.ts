import { Controller, Get } from '@nestjs/common';

import { DashboardService } from './dashboard.service';
import { DashboardPostStatsDto } from './dtos';

/**
 * Dashboard Controller - Handles dashboard analytics endpoints
 */
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  // Get blog post statistics and analytics data
  @Get('stats')
  async getStatistics(): Promise<DashboardPostStatsDto> {
    return this.dashboardService.getPostStatistics();
  }
}
