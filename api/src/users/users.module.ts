import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../company/company.entity';
import { Roles } from '../roles/roles.entity';
import { UserCredentials } from './entities/user-credentials.entity';
import { User } from './entities/user.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    TypeOrmModule.forFeature([UserCredentials]),
    TypeOrmModule.forFeature([Company]),
    TypeOrmModule.forFeature([Roles]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
