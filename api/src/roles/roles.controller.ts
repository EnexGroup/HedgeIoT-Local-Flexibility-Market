import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RolesService } from './roles.service';

@ApiTags('Roles')
@Controller('roles')
export class RolesController {
  constructor(private readonly roleService: RolesService) {}
  // GET /roles
  @ApiOperation({ summary: 'Get all roles' })
  @ApiResponse({ status: 200, description: 'Returns a list of all roles' })
  @Get()
  findRoles() {
    return this.roleService.findRoles();
  }
  @ApiOperation({ summary: 'Create a new role' })
  @ApiResponse({ status: 201, description: 'Role successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiBearerAuth()
  @UseGuards(AccessTokenGuard)
  @Post()
  createRole(@Body(ValidationPipe) role: CreateRoleDto) {
    //todo: fix types and add validations
    return this.roleService.createRoles(role.name, role?.description);
  }
  @ApiOperation({ summary: 'Update a role' })
  @ApiResponse({ status: 200, description: 'Role successfully updated' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiResponse({ status: 404, description: 'Role not found' })
  @ApiParam({ name: 'id', description: 'Role ID', type: 'number' })
  @ApiBearerAuth()
  @UseGuards(AccessTokenGuard)
  @Patch(':id')
  updateRole(
    @Param('id') id: number,
    @Body(ValidationPipe) role: UpdateRoleDto,
  ) {
    return this.roleService.updateRole(id, role);
  }

  @UseGuards(AccessTokenGuard)
  @Delete(':id')
  deleteRole(@Param('id') id: number) {
    return this.roleService.deleteRole(id);
  }
}
