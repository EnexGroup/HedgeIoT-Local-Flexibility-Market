import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { NotificationService } from '../notification.service';

@Injectable()
export class NotificationTaskService {
  private readonly logger = new Logger(NotificationTaskService.name);

  constructor(private readonly notificationService: NotificationService) {}

  /**
   * Runs every day at 2:00 AM to clean up old SYSTEM notifications
   * Deletes SYSTEM notifications that are more than a week old
   */
  @Cron('0 0 2 * * *', {
    name: 'cleanup-old-system-notifications',
    timeZone: 'UTC',
  })
  async cleanupOldSystemNotifications() {
    this.logger.log('Starting scheduled cleanup of old SYSTEM notifications');

    try {
      const result =
        await this.notificationService.cleanupOldSystemNotifications();
      this.logger.log(`Cleanup completed: ${result.message}`);

      if (result.deletedCount > 0) {
        this.logger.log(
          `Deleted notification IDs: ${result.deletedIds.join(', ')}`,
        );
      }
    } catch (error) {
      this.logger.error(
        'Error during scheduled notification cleanup:',
        error.message,
      );
      this.logger.error(error.stack);
    }
  }
  /**
   * Runs every day at 2:02 AM to hard delete soft-deleted notifications
   */
  @Cron('0 2 2 * * *', {
    name: 'hard-delete-old-soft-deleted-notifications',
    timeZone: 'UTC',
  })
  async hardDeleteOldSoftDeletedNotifications() {
    this.logger.log(
      'Starting scheduled hard delete of old soft-deleted notifications',
    );

    try {
      const result =
        await this.notificationService.hardDeleteOldSoftDeletedNotifications();
      this.logger.log(`Hard delete completed: ${result.message}`);

      if (result.deletedCount > 0) {
        this.logger.log(
          `Hard deleted notification IDs: ${result.deletedIds.join(', ')}`,
        );
      }
    } catch (error) {
      this.logger.error(
        'Error during scheduled hard delete of soft-deleted notifications:',
        error.message,
      );
      this.logger.error(error.stack);
    }
  }
}
