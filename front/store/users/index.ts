import { defineStore } from 'pinia';
import { useToastStore } from '../toast';
import { UserActions, UserState } from './types';

export const useUsersStore = defineStore<'users', UserState, any, UserActions>(
  'users',
  {
    state: () => {
      return {
        loading: true,
        users: [],
      };
    },
    getters: {},
    actions: {
      async list() {
        try {
          this.loading = true;
          const result = await useNuxtApp().$api.users.list();
          this.users = result;
          this.loading = false;
        } catch (error: any) {
          useToastStore().set_toast({ type: 'error', message: error.message });
        }
      },
    },
  }
);
