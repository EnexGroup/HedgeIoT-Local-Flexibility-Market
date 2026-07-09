import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}
  @ApiOperation({ summary: 'Get traded quantities per node' })
  @ApiResponse({
    status: 200,
    description: 'Returns traded quantities per node',
  })
  @Get('/trade/quantities')
  async getTratedQauantitiesPerNode() {
    return this.analyticsService.getTradedQuantitiesPerNode();
  }
  @ApiOperation({ summary: 'Get weighted average price per node' })
  @ApiResponse({
    status: 200,
    description: 'Returns weighted average price per node',
  })
  @Get('/trade/prices')
  async getWeightedAveragePricePerNode() {
    return this.analyticsService.getWeightedAveragePricePerNode();
  }
  @ApiOperation({ summary: 'Get social welfare per node' })
  @ApiResponse({ status: 200, description: 'Returns social welfare per node' })
  @Get('/trade/welfare')
  async getSocialWelfarePerNode() {
    return this.analyticsService.getSocialWelfarePerNode();
  }
  @ApiOperation({ summary: 'Get daily total numbers' })
  @ApiResponse({
    status: 200,
    description: 'Returns daily total numbers for analytics',
  })
  @Get('/totals')
  async getTotalNumberDaily() {
    return this.analyticsService.getTotalNumberDaily();
  }
}
