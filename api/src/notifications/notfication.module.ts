import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from 'src/company/company.entity';
import { User } from 'src/users/entities/user.entity';
import { NotificationController } from './notification.controller';
import { Notification } from './notification.entity';
import { NotificationService } from './notification.service';
import { NotificationTaskService } from './tasks/notification.task';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification]),
    TypeOrmModule.forFeature([User]),
    TypeOrmModule.forFeature([Company]),
  ],
  controllers: [NotificationController],
  providers: [NotificationService, NotificationTaskService],
})
export class NotificationModule {}
