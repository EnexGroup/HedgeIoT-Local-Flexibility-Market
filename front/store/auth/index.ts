import { defineStore } from 'pinia';
import { TRole } from '~/types/auth';
import { useToastStore } from '../toast';
import { AuthActions, AuthGetters, AuthState } from './types';

export const useAuthStore = defineStore<
  'auth',
  AuthState,
  AuthGetters,
  AuthActions
>('auth', {
  state: () => {
    return {
      formRendered: false,
      loading: true,
      user: null,
      roles: [],
      form: {
        company: {
          cmp_name: null,
          cmp_address: null,
          cmp_phone: null,
          cmp_country: null,
          cmp_vat: null,
          role: null,
        },
        user: {
          usr_name: null,
          usr_email: null,
          password: null,
          confirmPassword: null,
        },
        documents: {
          document1: null,
          document2: null,
          document3: null,
          document4: null,
        },
      },
    };
  },
  persist: true,
  getters: {
    isAdmin: (state: AuthState) => {
      return state.user?.usr_company?.cmp_role?.rl_name == TRole.OPERATOR;
    },
    isDSO: (state: AuthState) => {
      return state.user?.usr_company?.cmp_role?.rl_name === TRole.DSO;
    },
    isTSO: (state: AuthState) => {
      return state.user?.usr_company?.cmp_role?.rl_name === TRole.TSO;
    },
    isSystemOperator: (state: AuthState) => {
      return (
        state.user?.usr_company?.cmp_role?.rl_name === TRole.TSO ||
        state.user?.usr_company?.cmp_role?.rl_name === TRole.DSO
      );
    },
    isFSP: (state: AuthState) => {
      return state.user?.usr_company?.cmp_role?.rl_name === TRole.FSP;
    },
  },
  actions: {
    async login() {
      const toastStore = useToastStore();
      try {
        if (!this.form.user.usr_email || !this.form.user.password) {
          throw new Error('Login:No email or password');
        }

        const { user, tokens } = await useNuxtApp().$api.auth.login({
          email: this.form.user.usr_email,
          password: this.form.user.password,
        });

        this.form.user.password = null;
        await this.$reset();

        this.user = user;
        const accessTokenRef = useCookie('accessToken', { maxAge: 45 * 60 });
        const refreshTokenRef = useCookie('refreshToken', { maxAge: 3600 });

        accessTokenRef.value = tokens.accessToken;
        refreshTokenRef.value = tokens.refreshToken;

        this.loading = true;

        await navigateTo('/dashboard');
      } catch (error: any) {
        const errorMessage = error.data?.message || error.message;
        toastStore.set_toast({ type: 'error', message: errorMessage });
      }
    },
    /**
     * Sign up a new user
     */
    async register() {
      try {
        // Call the signup method of the $api.auth object from the Nuxt app
        const { user } = await useNuxtApp().$api.auth.register({
          ...this.form,
        });

        // Assign the user object to the user property of the current instance
        this.user = user;

        // Set loading //
        this.loading = true;

        // Navigate to the dashboard
        await navigateTo('/user-inactive');
      } catch (error: any) {
        console.log('SignUp: Error', error);
        useToastStore().set_toast({
          type: 'error',
          message: `SignUp failed: ${error.message}`,
        });
      }
    },
    async logout() {
      try {
        await useNuxtApp().$api.auth.logout();
        const accessTokenRef = useCookie('accessToken', { maxAge: 3600 });
        const refreshTokenRef = useCookie('refreshToken', { maxAge: 3600 });

        accessTokenRef.value = null;
        refreshTokenRef.value = null;
        console.log('logging out', accessTokenRef, refreshTokenRef);

        await navigateTo('/');
        await this.$reset();
      } catch (error: any) {
        useToastStore().set_toast({ type: 'error', message: error.message });
      }
    },
    async refreshToken() {
      try {
        const { refreshToken, accessToken } =
          await useNuxtApp().$api.auth.refresh();
      } catch (error: any) {
        useToastStore().set_toast({ type: 'error', message: error.message });
      }
    },
    async loadRoles() {
      try {
        this.loading = true;
        console.log('loading roles', this.loading);
        const res = await useNuxtApp().$api.roles.list();
        console.log('roles', res);
        this.roles = res;
        this.loading = false;
      } catch (error: any) {
        // useToastStore().set_toast({type:'error', message:`Load roles: ${error.message}`})
      }
    },
  },
});
