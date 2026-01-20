import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../company/company.entity';
import { GoogleMapsService } from '../location/gmap.service';
import { Node } from '../node/node.entity';
import { Notification } from '../notifications/notification.entity';
import { NotificationService } from '../notifications/notification.service';
import { User } from '../users/entities/user.entity';
import { AssetController } from './asset.controller';
import { AssetService } from './asset.service';
import { Asset } from './enities/asset.entity';
import { Portfolio } from './enities/portfolio.entity';
import { PortfolioController } from './portfolio.controller';
import { PortfolioService } from './portfolio.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Asset]),
    TypeOrmModule.forFeature([Company]),
    TypeOrmModule.forFeature([Node]),
    TypeOrmModule.forFeature([Portfolio]),
    TypeOrmModule.forFeature([User]),
    TypeOrmModule.forFeature([Notification]),
  ],
  controllers: [AssetController, PortfolioController],
  providers: [
    AssetService,
    GoogleMapsService,
    PortfolioService,
    NotificationService,
  ],
})
export class AssetModule {}
