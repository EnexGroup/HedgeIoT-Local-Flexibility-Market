import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Company } from 'src/company/company.entity';
import { User } from 'src/users/entities/user.entity';
import { In, LessThan, Repository } from 'typeorm';
import { Notification, NotificationTypeEnum } from './notification.entity';

@Injectable()
export class NotificationService {
  logger: Logger;
  constructor(
    @InjectRepository(Notification)
    private notificationRepo: Repository<Notification>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Company)
    private companyRepo: Repository<Company>,
  ) {
    this.logger = new Logger(NotificationService.name);
  }

  async list(): Promise<Notification[]> {
    this.logger.log(`list()`);
    return this.notificationRepo.find({ relations: { ntf_user: true } });
  }

  async getUsersNotifications(usr_id: number) {
    this.logger.log(`getUsersNotification(usr_id:${usr_id})`);
    return this.notificationRepo.find({
      where: { ntf_user: { usr_id } },
      relations: { ntf_user: true },
      order: { ntf_date_created: 'DESC' },
    });
  }

  async sendNotificationToAllUsers(data: {
    event: string;
    message: string;
    type: string;
  }) {
    this.logger.log(`sendNotificationToAllUsers()`);
    this.logger.log(data);

    const users = await this.userRepo.find();
    if (!users.length) {
      this.logger.warn('No users found to send notifications');
      return [];
    }

    const notifications: Notification[] = users.map((user) =>
      this.notificationRepo.create({
        ntf_event: data.event,
        ntf_message: data.message,
        ntf_type: data.type,
        ntf_user: user,
      }),
    );

    await this.notificationRepo.save(notifications);
    return notifications;
  }

  async sendNotificationByRole(
    roles: string[],
    data: {
      event: string;
      message: string;
      type: string;
    },
  ) {
    this.logger.log(
      `sendNotificationByRole(rl_name: ${JSON.stringify(roles)})`,
    );
    if (!roles || !roles.length) {
      this.logger.warn('No role names provided');
      return [];
    }

    // Find users who belong to a company and have at least one of the specified roles

    const users = await this.userRepo.find({
      where: {
        usr_company: { cmp_role: { rl_name: In(roles) } },
      },
      relations: {
        usr_company: {
          cmp_role: true,
        },
      },
    });

    if (!users.length) {
      this.logger.warn('No users found for the specified company roles');
      return [];
    }

    const notifications: Notification[] = users.map((user) =>
      this.notificationRepo.create({
        ntf_event: data.event,
        ntf_message: data.message,
        ntf_type: data.type,
        ntf_user: user,
      }),
    );

    await this.notificationRepo.save(notifications);
    return notifications;
  }

  async sendNotificationToCompany(data: {
    cmp_id: number;
    event: string; //! Might change later
    message: string;
    type: string; //! Might change to NotificationTypeEnum
  }) {
    this.logger.log(`sendNotificationToCompany()`);
    this.logger.log(data);
    if (!data.cmp_id) {
      this.logger.error(`sendNotificationToCompany(): cmp_id not found`);
      throw new HttpException('cmp_id not found', HttpStatus.NOT_FOUND);
    }

    const company = await this.companyRepo.findOne({
      where: { cmp_id: data.cmp_id },
      relations: { users: true },
    });

    if (!company) {
      this.logger.error(
        `sendNotificationToCompany(): Company with id ${data.cmp_id} not found`,
      );
      throw new HttpException('Company not found', HttpStatus.NOT_FOUND);
    }

    const notifications: Notification[] = company.users.map((user) => {
      const notification = this.notificationRepo.create({
        ntf_event: data.event,
        ntf_message: data.message,
        ntf_type: data.type,
        ntf_user: user,
      });
      return notification;
    });

    await this.notificationRepo.save(notifications);
    return notifications;
  }

  async readNotification(ntf_id: number) {
    this.logger.log(`readNotification(ntf_id:${ntf_id})`);
    const notification = await this.notificationRepo.findOne({
      where: { ntf_id },
    });
    if (!notification) {
      this.logger.error(
        `readNotification(): Notification with id ${ntf_id} not found`,
      );
      throw new HttpException('Notification not found', HttpStatus.NOT_FOUND);
    }
    notification.ntf_status = 'READ';
    await this.notificationRepo.save(notification);
    return notification;
  }

  async readAllNotificationOfUser(usr_id) {
    this.logger.log(`readAllNotificationOfUser(usr_id:${usr_id})`);
    const notifications = await this.notificationRepo.find({
      where: { ntf_user: { usr_id } },
    });
    if (!notifications.length) {
      this.logger.warn(`No notifications found for user with id ${usr_id}`);
      return [];
    }
    for (const notification of notifications) {
      notification.ntf_status = 'READ';
    }
    await this.notificationRepo.save(notifications);
    return notifications;
  }

  async deleteNotification(ntf_id: number) {
    this.logger.log(`deleteNotification(ntf_id:${ntf_id})`);
    const notification = await this.notificationRepo.findOne({
      where: { ntf_id },
    });
    if (!notification) {
      this.logger.error(
        `deleteNotification(): Notification with id ${ntf_id} not found`,
      );
      throw new HttpException('Notification not found', HttpStatus.NOT_FOUND);
    }
    await this.notificationRepo.softDelete(ntf_id);
    return { message: 'Notification soft deleted', ntf_id };
  }

  async deleteAllNotificationsOfUser(usr_id: number) {
    this.logger.log(`deleteAllNotificationsOfUser(usr_id:${usr_id})`);

    const user = await this.userRepo.findOne({ where: { usr_id } });
    if (!user) {
      this.logger.error(
        `deleteAllNotificationsOfUser(): User with id ${usr_id} not found`,
      );
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    const notifications = await this.notificationRepo.find({
      where: { ntf_user: { usr_id } },
    });
    if (!notifications.length) {
      this.logger.warn(`No notifications found for user with id ${usr_id}`);
      return [];
    }
    const ntfIds = notifications.map((n) => n.ntf_id);
    await this.notificationRepo.softDelete(ntfIds);
    return {
      message: 'All notifications for user soft deleted',
      usr_id,
      ntfIds,
    };
  }

  /**
   * Deletes SYSTEM notifications that are older than a week
   * This method is designed to be called by a scheduled task
   */
  async cleanupOldSystemNotifications(): Promise<{
    message: string;
    deletedCount: number;
    deletedIds: number[];
  }> {
    this.logger.log('cleanupOldSystemNotifications()');

    // Calculate date two days ago
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    this.logger.log(
      `Cleaning up SYSTEM notifications older than: ${twoDaysAgo.toISOString()}`,
    );

    // Find old SYSTEM notifications
    const oldSystemNotifications = await this.notificationRepo.find({
      where: {
        ntf_type: NotificationTypeEnum.SYSTEM,
        ntf_date_created: LessThan(twoDaysAgo.toISOString()),
      },
      select: ['ntf_id', 'ntf_message', 'ntf_date_created'],
    });

    if (!oldSystemNotifications.length) {
      this.logger.log('No old SYSTEM notifications found to delete');
      return {
        message: 'No old SYSTEM notifications found to delete',
        deletedCount: 0,
        deletedIds: [],
      };
    }

    const notificationIds = oldSystemNotifications.map((n) => n.ntf_id);
    this.logger.log(
      `Found ${notificationIds.length} old SYSTEM notifications to delete: ${notificationIds.join(', ')}`,
    );

    // Soft delete the notifications
    await this.notificationRepo.softDelete(notificationIds);

    this.logger.log(
      `Successfully deleted ${notificationIds.length} old SYSTEM notifications`,
    );

    return {
      message: `Successfully deleted ${notificationIds.length} old SYSTEM notifications`,
      deletedCount: notificationIds.length,
      deletedIds: notificationIds,
    };
  }

  /**
   * Hard deletes all notifications that were soft deleted more than a week ago.
   * Intended for scheduled cleanup tasks.
   */
  async hardDeleteOldSoftDeletedNotifications(): Promise<{
    message: string;
    deletedCount: number;
    deletedIds: number[];
  }> {
    this.logger.log('hardDeleteOldSoftDeletedNotifications()');

    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    // Find notifications soft deleted more than two days ago
    const oldSoftDeleted = await this.notificationRepo
      .createQueryBuilder('notification')
      .withDeleted()
      .where('notification.deletedAt IS NOT NULL')
      .andWhere('notification.deletedAt < :twoDaysAgo', { twoDaysAgo })
      .select(['notification.ntf_id'])
      .getMany();

    if (!oldSoftDeleted.length) {
      this.logger.log('No old soft deleted notifications found to hard delete');
      return {
        message: 'No old soft deleted notifications found to hard delete',
        deletedCount: 0,
        deletedIds: [],
      };
    }

    const ids = oldSoftDeleted.map((n) => n.ntf_id);

    await this.notificationRepo
      .createQueryBuilder()
      .delete()
      .from(Notification)
      .whereInIds(ids)
      .execute();

    this.logger.log(
      `Hard deleted ${ids.length} notifications: ${ids.join(', ')}`,
    );

    return {
      message: `Hard deleted ${ids.length} notifications`,
      deletedCount: ids.length,
      deletedIds: ids,
    };
  }
}
