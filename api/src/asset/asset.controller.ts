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
  Query,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateAssetDto,
  UpdateAssetDto,
  UpdateAssetStatusDto,
} from './asset.dto';
import { AssetService } from './asset.service';

@ApiTags('Assets')
@Controller('asset')
export class AssetController {
  constructor(private readonly assetService: AssetService) {}
  @ApiOperation({ summary: 'Get list of assets' })
  @ApiResponse({ status: 200, description: 'Returns a list of assets' })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter assets by status',
  })
  @Get('/list')
  list(@Query('status') ast_status?: string) {
    return this.assetService.list(ast_status);
  }
  @ApiOperation({ summary: 'Get asset by ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns the asset with the specified ID',
  })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  @ApiParam({ name: 'id', description: 'Asset ID', type: 'number' })
  @Get('/:id')
  getAssetById(@Param('id', ParseIntPipe) ast_id: number) {
    return this.assetService.getByAssetId(ast_id);
  }
  @ApiOperation({ summary: 'Get assets for a specific company' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of assets for the specified company',
  })
  @ApiParam({ name: 'id', description: 'Company ID', type: 'number' })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter assets by status',
  })
  @Get('/company/:id')
  listCompanyAsset(
    @Param('id', ParseIntPipe) cmp_id: number,
    @Query('status') ast_status?: string,
  ) {
    return this.assetService.listCompanysAsset(cmp_id, ast_status);
  }
  @ApiOperation({ summary: 'Create a new asset for a company' })
  @ApiResponse({ status: 201, description: 'Asset successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiParam({ name: 'id', description: 'Company ID', type: 'number' })
  @Post('/company/:id')
  createAsset(
    @Param('id', ParseIntPipe) companyId: number,
    @Body(ValidationPipe) asset: CreateAssetDto, //todo:fix
  ) {
    return this.assetService.createCompanyAsset(companyId, asset);
  }
  @ApiOperation({ summary: 'Update an asset' })
  @ApiResponse({ status: 200, description: 'Asset successfully updated' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  @ApiParam({ name: 'id', description: 'Asset ID', type: 'number' })
  @Patch('/:id')
  updateAsset(
    @Param('id', ParseIntPipe) ast_id: number,
    @Body(ValidationPipe) asset: UpdateAssetDto, //todo:fix
  ) {
    return this.assetService.updateAsset(ast_id, asset);
  }
  @ApiOperation({ summary: 'Update asset status' })
  @ApiResponse({
    status: 200,
    description: 'Asset status successfully updated',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  @ApiParam({ name: 'id', description: 'Asset ID', type: 'number' })
  @Patch('/:id/status')
  updateAssetStatus(
    @Param('id', ParseIntPipe) ast_id: number,
    @Body(ValidationPipe) body: UpdateAssetStatusDto, //todo:fix
  ) {
    return this.assetService.updateAssetStatus(ast_id, body);
  }

  // @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.OK)
  @Delete(':id')
  delete(@Param('id', ParseIntPipe) ast_id: number) {
    return this.assetService.deleteAsset(ast_id);
  }
}
