import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { SettlementService } from './settlement.service';

@Controller('settlement')
export class SettlementController {
  constructor(private readonly settlementService: SettlementService) {}

  @Get('/calculate/daily')
  calculateDailySettlement() {
    return this.settlementService.calculateDailySettlement();
  }

  @Get('/results/company/:id')
  getUsersSettlementResults(
    @Param('id', ParseIntPipe) cmp_id: number,
    @Query('date') date?: string,
  ) {
    if (date) {
      return this.settlementService.getCompanyOrdersAndSettlement(cmp_id, date);
    }
    return this.settlementService.getUsersSettlementResults(cmp_id);
  }

  @Get('/results/all')
  getAllSettlementResults() {
    return this.settlementService.getAllSettlementResults();
  }
}
