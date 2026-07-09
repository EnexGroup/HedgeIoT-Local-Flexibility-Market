import { Notification } from '~/types/notification';

export interface NotificationState {
  loading: boolean;
  notifications: Notification[];
}

export interface NotificationGetters {}
export interface NotificationActions {
  loadUsersNotification(usr_id: number): void;
  readNotification(ntf_id: number): void;
  deleteNotification(ntf_id: number): void;
  deleteUsersNotifications(usr_id: number): void;
}
