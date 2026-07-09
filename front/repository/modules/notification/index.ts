import FetchFactory from '~/repository/factory';
import { Notification } from '~/types/notification';

export class NotificationsModule extends FetchFactory<any> {
  private RESOURCE = '/notification';

  async loadUsersNotifcations(usr_id: number): Promise<Notification[]> {
    return await this.call('GET', `${this.RESOURCE}/user/${usr_id}`);
  }

  async readNotification(ntf_id: number): Promise<Notification> {
    return await this.call('PATCH', `${this.RESOURCE}/${ntf_id}/read`);
  }

  async deleteNotification(ntf_id: number): Promise<void> {
    await this.call('DELETE', `${this.RESOURCE}/${ntf_id}`);
  }

  async deleteAllUsersNotifications(usr_id: number): Promise<void> {
    await this.call('DELETE', `${this.RESOURCE}/user/${usr_id}`);
  }
}
