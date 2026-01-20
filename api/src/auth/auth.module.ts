import { Module } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../company/company.entity';
import { Roles } from '../roles/roles.entity';
import { RolesService } from '../roles/roles.service';
import { UserCredentials } from '../users/entities/user-credentials.entity';
import { User } from '../users/entities/user.entity';
import { UsersModule } from '../users/users.module';
import { AccessTokenStrategy, RefreshTokenStrategy } from './strategies';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    TypeOrmModule.forFeature([Roles]),
    TypeOrmModule.forFeature([UserCredentials]),
    TypeOrmModule.forFeature([Company]),
    JwtModule.register({}), //! Import the JWT module
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    UsersService,
    RolesService,
    ConfigService,
    AccessTokenStrategy, // Import strategy as service
    RefreshTokenStrategy, // Import strategy as service
  ],
})
export class AuthModule {}
