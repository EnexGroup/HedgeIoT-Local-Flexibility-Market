import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Node } from '../node/node.entity';
import { Order } from '../orders/order.entity';
import { MTUEntity } from '../timeframes/entities/mtu.entity';
import { AggregatedCurvePoint } from './aggregated_curve_point.entity';
import { AggregatedCurvesController } from './aggregated_curves.controller';
import { AggregatedCurvesService } from './aggregated_curves.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([AggregatedCurvePoint]),
    TypeOrmModule.forFeature([MTUEntity]),
    TypeOrmModule.forFeature([Node]),
    TypeOrmModule.forFeature([Order]),
  ],
  controllers: [AggregatedCurvesController],
  providers: [AggregatedCurvesService],
})
export class AggregatedCurvesModule {}
