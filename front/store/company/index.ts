import { defineStore } from 'pinia';
import { Company } from '~/types/auth';
import { useToastStore } from '../toast';
import { CompanyActions, CompanyState } from './types';

export const useCompanyStore = defineStore<
  'company',
  CompanyState,
  any,
  CompanyActions
>('company', {
  state: () => ({
    loading: true,
    companies: [],
    selectedCompany: null,
    deleteCmpModal: false,
    userModal: {
      user: {
        usr_name: null,
        usr_email: null,
      },
      status: false,
      type: 'edit',
      loading: false,
    },
    filters: {
      search: undefined,
      role: null,
    },
  }),
  getters: {
    getCompanies() {
      return this.companies.filter((company: Company) => {
        if (
          this.filters.search &&
          !company.cmp_name
            ?.toLowerCase()
            .includes(this.filters.search.toLowerCase())
        ) {
          return false;
        }
        if (
          this.filters.role &&
          company.cmp_role.rl_name !== this.filters.role
        ) {
          return false;
        }
        return true;
      });
    },
  },
  actions: {
    async list() {
      const toastStore = useToastStore();
      try {
        this.loading = true;
        this.companies = await useNuxtApp().$api.company.list();
        this.loading = false;
      } catch (error: any) {
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      }
    },
    async getCompanyInfo(companyId: number) {
      const toastStore = useToastStore();
      try {
        this.loading = true;
        this.selectedCompany = await useNuxtApp().$api.company.getCompanyInfo(
          companyId
        );
        this.loading = false;
      } catch (error: any) {
        this.loading = false;
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      }
    },
    async editCompanyValue(obj) {
      const toastStore = useToastStore();
      try {
        this.loading = true;
        const companyId = this.selectedCompany?.cmp_id;
        if (!companyId) {
          throw new Error(`Not Found:  Cannot find the company id`);
        }

        this.selectedCompany = await useNuxtApp().$api.company.editCompanyInfo(
          companyId,
          obj
        );

        this.loading = false;
        toastStore.set_toast({
          type: 'success',
          message: `Company updated successfuly`,
        });
      } catch (error: any) {
        this.loading = false;
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      }
    },
    async deleteCompany(companyId) {
      const toastStore = useToastStore();
      try {
        this.loading = true;

        const companyId = this.selectedCompany?.cmp_id;
        if (!companyId) {
          throw new Error(`Error: Company Id note found`);
        }

        await useNuxtApp().$api.company.deleteCompany(companyId);

        this.loading = false;

        toastStore.set_toast({
          type: 'success',
          message: `Delete ${this.userModal.user.usr_name} user successfuly`,
        });

        window.location.href = '/company';
      } catch (error: any) {
        this.loading = false;
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      }
    },
    async deleteUser(userId) {
      const toastStore = useToastStore();
      try {
        this.loading = true;

        const { usr_id, ...user } = this.userModal.user;
        if (!usr_id) {
          throw new Error(`Error: User_id note found`);
        }

        const companyId = this.selectedCompany?.cmp_id;
        if (!companyId) {
          throw new Error(`Error: Company Id note found`);
        }

        await useNuxtApp().$api.users.delete(usr_id);
        await this.$reset();

        await this.getCompanyInfo(companyId);

        this.loading = false;

        toastStore.set_toast({
          type: 'success',
          message: `Delete ${this.userModal.user.usr_name} user successfuly`,
        });
      } catch (error: any) {
        this.loading = false;
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      }
    },
    async editUser() {
      const toastStore = useToastStore();

      try {
        this.loading = true;

        const { usr_id, ...user } = this.userModal.user;
        if (!usr_id) {
          throw new Error(`Error: User Id note found`);
        }

        const companyId = this.selectedCompany?.cmp_id;
        if (!companyId) {
          throw new Error(`Error: Company Id note found`);
        }

        await useNuxtApp().$api.users.edit(usr_id, user);
        await this.$reset();

        await this.getCompanyInfo(companyId);

        this.loading = false;

        toastStore.set_toast({
          type: 'success',
          message: `Edit ${this.userModal.user.usr_name} user successfuly`,
        });
      } catch (error: any) {
        this.loading = false;
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      }
    },
    async addUser() {
      const toastStore = useToastStore();

      try {
        this.loading = true;

        console.log('Add User: ', this.userModal.user);

        const companyId = this.selectedCompany?.cmp_id;
        if (!companyId) {
          throw new Error(`Error: Company Id note found`);
        }

        const { usr_name, usr_email, password, ...rest } = this.userModal.user;

        if (!usr_name || !usr_email || !password) {
          throw new Error(`Error: Some info missing from the form`);
        }

        await useNuxtApp().$api.users.create(companyId, {
          usr_name,
          usr_email,
          password,
        });

        await this.$reset();

        await this.getCompanyInfo(companyId);

        toastStore.set_toast({
          type: 'success',
          message: `Add ${this.userModal.user.usr_name} user successfuly`,
        });
        setTimeout(() => {
          this.loading = false;
        }, 1000);
      } catch (error: any) {
        this.loading = false;
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      }
    },
    async changeCompanyStatus(cmp_id, body) {
      const toastStore = useToastStore();
      try {
        this.loading = true;
        if (!cmp_id) {
          throw new Error(`Not Found:  Cannot find the company id`);
        }

        await useNuxtApp().$api.company.changeCompanyStatus(cmp_id, body);

        await this.$reset();

        await this.list();

        this.loading = false;
        toastStore.set_toast({
          type: 'success',
          message: `Company status changed successfuly`,
        });
      } catch (error: any) {
        this.loading = false;
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      }
    },
  },
});
