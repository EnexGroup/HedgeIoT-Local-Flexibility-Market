import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { getNotificationText, NEvents } from 'src/config/messages';
import { NotificationTypeEnum } from 'src/notifications/notification.entity';
import { NotificationService } from 'src/notifications/notification.service';
import { SettlementService } from './settlement.service';

@Injectable()
export class SettlementTaskService {
  logger: Logger;

  constructor(
    private settlmentService: SettlementService,
    private notificationService: NotificationService,
  ) {
    this.logger = new Logger(SettlementTaskService.name);
  }

  // could run it at 11.48
  @Cron('3 0 * * *')
  async handleSettlementTask() {
    this.logger.log('handleSettlementTask()');
    this.logger.log('Running settlement task at 00:03 AM');
    try {
      // Add your settlement logic here
      await this.settlmentService.calculateDailySettlement();
      await this.notificationService.sendNotificationToAllUsers({
        event: NEvents.SETTLEMENT_FINISHED,
        message: getNotificationText(NEvents.SETTLEMENT_FINISHED)(),
        type: NotificationTypeEnum.SYSTEM,
      });
    } catch (error) {
      this.logger.error(
        'Error during settlement task',
        error instanceof Error ? error.stack : String(error),
      );
      // Optionally notify about the error
    } finally {
      this.logger.log('Settlement task finished');
    }
  }
}
