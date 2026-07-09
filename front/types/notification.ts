export interface Notification {
  ntf_id: number;
  ntf_event: string;
  ntf_message: string;
  ntf_status: string;
  ntf_type: string;
}

export namespace TNotificationStatus {
  export const READ = 'READ';
  export const UNREAD = 'UNREAD';
}

export namespace TNotificationType {
  export const ACTION = 'ACTION';
  export const SYSTEM = 'SYSTEM';
}
