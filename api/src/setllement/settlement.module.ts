import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from 'src/company/company.entity';
import { Notification } from 'src/notifications/notification.entity';
import { NotificationService } from 'src/notifications/notification.service';
import { Order } from 'src/orders/order.entity';
import { MTUEntity } from 'src/timeframes/entities/mtu.entity';
import { User } from 'src/users/entities/user.entity';
import { SettlementController } from './settlement.controller';
import { SettlementResults } from './settlement.results.entity';
import { SettlementService } from './settlement.service';
import { SettlementTaskService } from './settlement.task';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order]),
    TypeOrmModule.forFeature([MTUEntity]),
    TypeOrmModule.forFeature([SettlementResults]),
    TypeOrmModule.forFeature([Notification]),
    TypeOrmModule.forFeature([User]),
    TypeOrmModule.forFeature([Company]),
  ],
  controllers: [SettlementController],
  providers: [SettlementService, SettlementTaskService, NotificationService],
})
export class SettlementModule {}
