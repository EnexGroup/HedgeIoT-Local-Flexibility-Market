import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  ValidationPipe,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
// DTO: Data Transfer Object //
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDTO } from './dto/update-user.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}
  // @UseGuards(AccessTokenGuard)
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'Returns a list of all users' })
  @Get()
  findAll() {
    return this.userService.findUsers();
  }
  //   @UseGuards(AccessTokenGuard)
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns the user with the specified ID',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiParam({ name: 'id', description: 'User ID', type: 'number' })
  @Get(':id') //
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findUserById(id);
  }
  //   @UseGuards(AccessTokenGuard)
  @ApiOperation({ summary: 'Create a new user for a company' })
  @ApiResponse({ status: 201, description: 'User successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiParam({ name: 'id', description: 'Company ID', type: 'number' })
  @Post('/company/:id')
  create(
    @Param('id', ParseIntPipe) cmp_id: number,
    @Body(ValidationPipe) user: CreateUserDto,
  ) {
    return this.userService.createUser(user, cmp_id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) user: UpdateUserDTO,
  ) {
    return this.userService.updateUser(id, user);
  }

  @HttpCode(200)
  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.userService.deleteUser(id);
  }
}
