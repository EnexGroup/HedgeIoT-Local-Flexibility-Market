import { Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AggregatedCurvesService } from './aggregated_curves.service';

@ApiTags('Aggregated Curves')
@Controller('aggregated-curves')
export class AggregatedCurvesController {
  constructor(
    private readonly aggregatedCurvesService: AggregatedCurvesService,
  ) {}
  @ApiOperation({ summary: 'Get aggregated curves for a specific MTU' })
  @ApiResponse({
    status: 200,
    description: 'Returns aggregated curves for the specified MTU',
  })
  @ApiResponse({ status: 404, description: 'MTU not found' })
  @ApiParam({ name: 'mtu_id', description: 'MTU ID', type: 'number' })
  @Get(`/mtu/:mtu_id`)
  getMtusOrders(@Param('mtu_id', ParseIntPipe) mtu_id: number) {
    return this.aggregatedCurvesService.getAggregatedCurvesByMtu(mtu_id);
  }
  @ApiOperation({ summary: 'Create aggregated curves for a specific MTU' })
  @ApiResponse({
    status: 201,
    description: 'Aggregated curves successfully created',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Could not create aggregated curves',
  })
  @ApiResponse({ status: 404, description: 'MTU not found' })
  @ApiParam({ name: 'mtu_id', description: 'MTU ID', type: 'number' })
  @Post('/mtu/:mtu_id')
  createMtusCurves(@Param('mtu_id', ParseIntPipe) mtu_id: number) {
    return this.aggregatedCurvesService.createAggregatetedCurveForMtus(mtu_id);
  }
}
