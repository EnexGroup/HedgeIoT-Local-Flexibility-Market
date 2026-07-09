import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Node } from '../node/node.entity';
import { Order } from '../orders/order.entity';
import { MTUEntity } from '../timeframes/entities/mtu.entity';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([MTUEntity]),
    TypeOrmModule.forFeature([Node]),
    TypeOrmModule.forFeature([Order]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
