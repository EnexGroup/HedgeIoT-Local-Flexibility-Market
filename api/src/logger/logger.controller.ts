import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LoggerService } from './logger.service';

@ApiTags('Logs')
@Controller('log')
export class LoggerController {
  constructor(private loggerService: LoggerService) {}
  @ApiOperation({ summary: 'Get system logs' })
  @ApiResponse({ status: 200, description: 'Returns system logs' })
  @ApiQuery({
    name: 'id',
    required: false,
    description: 'Filter logs by user ID',
  })
  @Get()
  getLogs(@Query('id') userId?: string) {
    return this.loggerService.getLogs(userId);
  }
}
