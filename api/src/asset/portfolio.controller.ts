import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  ValidationPipe,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreatePortfolioDto } from './portfolio.dto';
import { PortfolioService } from './portfolio.service';

@ApiTags('Portfolios')
@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}
  @ApiOperation({ summary: 'Get list of all portfolios' })
  @ApiResponse({ status: 200, description: 'Returns a list of all portfolios' })
  @Get('/list')
  list() {
    return this.portfolioService.list();
  }
  @ApiOperation({ summary: 'Get portfolios for a specific company' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of portfolios for the specified company',
  })
  @ApiParam({ name: 'id', description: 'Company ID', type: 'number' })
  @Get('/company/:id')
  listCompanyPortfolios(@Param('id', ParseIntPipe) cmp_id: number) {
    return this.portfolioService.listCompanysPortfolios(cmp_id);
  }
  @ApiOperation({ summary: 'Get portfolio by ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns the portfolio with the specified ID',
  })
  @ApiResponse({ status: 404, description: 'Portfolio not found' })
  @ApiParam({ name: 'id', description: 'Portfolio ID', type: 'number' })
  @Get('/:id')
  getPortfolioById(@Param('id', ParseIntPipe) prft_id: number) {
    return this.portfolioService.getByPortfolioId(prft_id);
  }
  @ApiOperation({ summary: 'Create a new portfolio' })
  @ApiResponse({ status: 201, description: 'Portfolio successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @Post('/')
  createPortfolio(@Body(ValidationPipe) data: CreatePortfolioDto) {
    return this.portfolioService.createPortfolio(data);
  }

  @Patch('/:id')
  updatePortfolio(
    @Param('id', ParseIntPipe) prft_id: number,
    // @Body() data: PortfolioDto
  ) {
    // return this.portfolioService.updatePortfolio(prft_id, data);
  }

  @Delete('/:id')
  deletePortfolio(@Param('id', ParseIntPipe) prft_id: number) {
    return this.portfolioService.deletePortfolio(prft_id);
  }

  @Post('/portfolio/:prtf_id/assets/assign')
  assignAssetToPortfolio(
    @Param('prtf_id', ParseIntPipe) prft_id: number,
    @Body() data: number[],
  ) {
    return this.portfolioService.assignAssetToPortfolio(prft_id, data);
  }

  @Post('/portfolio/:prtf_id/assets/unassign')
  unassignAssetFromPortfolio(
    @Param('prtf_id', ParseIntPipe) prft_id: number,
    @Body() data: number[],
  ) {
    return this.portfolioService.removeAssetFromPortfolio(prft_id, data);
  }
}
