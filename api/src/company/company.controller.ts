import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  ValidationPipe,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  changeStatusDto,
  CreateCompanyDto,
  UpdateCompanyDto,
} from './company.dto';
import { CompanyService } from './company.service';

@ApiTags('Companies')
@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}
  // @UseGuards(AccessTokenGuard)
  @ApiOperation({ summary: 'Get list of all companies' })
  @ApiResponse({ status: 200, description: 'Returns a list of all companies' })
  @Get('/list')
  list() {
    return this.companyService.list();
  }
  // @UseGuards(AccessTokenGuard)
  @ApiOperation({ summary: 'Get company by ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns the company with the specified ID',
  })
  @ApiResponse({ status: 404, description: 'Company not found' })
  @ApiParam({ name: 'id', description: 'Company ID', type: 'number' })
  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.findById(id);
  }
  // @UseGuards(AccessTokenGuard)
  @ApiOperation({ summary: 'Create a new company' })
  @ApiResponse({ status: 201, description: 'Company successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @Post('')
  create(@Body(ValidationPipe) user: CreateCompanyDto) {
    return this.companyService.create(user);
  }

  // @UseGuards(AccessTokenGuard)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) body: UpdateCompanyDto,
  ) {
    return this.companyService.update(id, body);
  }

  // @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.OK)
  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.delete(id);
  }

  @Patch(':id/change-status')
  changeStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) body: changeStatusDto,
  ) {
    return this.companyService.changeStatus(id, body);
  }
}
