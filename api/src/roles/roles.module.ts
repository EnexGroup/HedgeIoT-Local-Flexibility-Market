import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../company/company.entity';
import { RolesController } from './roles.controller';
import { Roles } from './roles.entity';
import { RolesService } from './roles.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Roles]),
    TypeOrmModule.forFeature([Company]),
  ],
  controllers: [RolesController],
  providers: [RolesService],
})
export class RolesModule {}
