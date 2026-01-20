import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  ValidationPipe,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateNodeDto } from './node.dto';
import { NodeService } from './node.service';

@ApiTags('Nodes')
@Controller('nodes')
export class NodeController {
  constructor(private readonly nodeService: NodeService) {}
  @ApiOperation({ summary: 'Get list of all nodes' })
  @ApiResponse({ status: 200, description: 'Returns a list of all nodes' })
  @Get('/list')
  list() {
    return this.nodeService.list();
  }
  @ApiOperation({ summary: 'Get node by ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns the node with the specified ID',
  })
  @ApiResponse({ status: 404, description: 'Node not found' })
  @ApiParam({ name: 'id', description: 'Node ID', type: 'number' })
  @Get('/:id')
  getById(@Param('id', ParseIntPipe) nodeId: number) {
    return this.nodeService.getById(nodeId);
  }
  @ApiOperation({ summary: 'Create a new node' })
  @ApiResponse({ status: 201, description: 'Node successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @Post()
  create(@Body(ValidationPipe) node: CreateNodeDto) {
    return this.nodeService.create(node);
  }
}
