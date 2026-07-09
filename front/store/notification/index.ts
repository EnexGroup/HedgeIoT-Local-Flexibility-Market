import { defineStore } from 'pinia';
import { useToastStore } from '../toast';
import type { NotificationActions, NotificationState } from './types';

export const useNotificationStore = defineStore<
  'notification',
  NotificationState,
  any,
  NotificationActions
>('notification', {
  state: (): NotificationState => ({
    loading: false,
    notifications: [],
  }),

  getters: {},

  actions: {
    async loadUsersNotification(usr_id) {
      const toastStore = useToastStore();
      console.debug('\n\n\n usr_id', usr_id);
      try {
        this.loading = true;
        this.notifications =
          await useNuxtApp().$api.notifications.loadUsersNotifcations(usr_id);
      } catch (error: any) {
        this.loading = false;
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      } finally {
        this.loading = true;
      }
    },

    async readNotification(ntf_id) {
      const toastStore = useToastStore();

      try {
        const updatedNotification =
          await useNuxtApp().$api.notifications.readNotification(ntf_id);
        this.notifications = this.notifications.map((ntf) =>
          ntf.ntf_id === updatedNotification.ntf_id ? updatedNotification : ntf
        );
      } catch (error: any) {
        useToastStore().set_toast({ type: 'error', message: error.message });
        console.error(error);
      }
    },

    async deleteNotification(ntf_id) {
      const toastStore = useToastStore();

      this.loading = true;
      try {
        await useNuxtApp().$api.notifications.deleteNotification(ntf_id);
        this.notifications = this.notifications.filter(
          (ntf) => ntf.ntf_id !== ntf_id
        );
      } catch (error: any) {
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      } finally {
        this.loading = false;
      }
    },

    async deleteUsersNotifications(usr_id) {
      const toastStore = useToastStore();

      this.loading = true;
      try {
        await useNuxtApp().$api.notifications.deleteAllUsersNotifications(
          usr_id
        );
        this.notifications = [];
      } catch (error: any) {
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
  },
});
