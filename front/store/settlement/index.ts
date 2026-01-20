import { defineStore } from 'pinia';
import { useToastStore } from '../toast';
import { SettlementActions, SettlementState } from './type';

export const useSettlementStore = defineStore<
  'settlement',
  SettlementState,
  any,
  SettlementActions
>('settlement', {
  state: (): SettlementState => ({
    loading: false,
    settlementResults: [],
    dailyResults: {},
    filters: {
      search: null,
    },
  }),

  getters: {
    getOrdersByFilter(): any {
      const orders = this.dailyResults?.orders ?? [];

      const filtered = orders.filter((order: any) => {
        if (this.filters.search) {
          const s = this.filters.search.toString().toLowerCase();
          if (
            !order.ord_id?.toString().toLowerCase().includes(s) &&
            !order.ord_name?.toString().toLowerCase().includes(s) &&
            !order.portfolio?.prtf_name?.toLowerCase().includes(s) &&
            !order.node?.nd_name?.toLowerCase().includes(s) &&
            !order.node?.nd_unique_identifier?.toLowerCase().includes(s) &&
            !order.metering_point_id?.toString().toLowerCase().includes(s)
          ) {
            return false;
          }
        }
        return true;
      });

      const compareValues = (a: any, b: any) => {
        const aNum = Number(a);
        const bNum = Number(b);
        if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
        return String(a ?? '').localeCompare(String(b ?? ''));
      };

      return filtered.sort((a: any, b: any) => {
        const mtuCompare = compareValues(a.mtu_id, b.mtu_id);
        if (mtuCompare !== 0) return mtuCompare;
        return compareValues(a.ord_id, b.ord_id);
      });
    },
  },
  actions: {
    async loadCompanysSettlementResults(cmp_id) {
      const toastStore = useToastStore();
      try {
        this.loading = true;
        if (!cmp_id) {
          throw new Error('No cmp_id found.');
        }

        this.settlementResults =
          await useNuxtApp().$api.settlement.getCompanysResults(cmp_id);
      } catch (error: any) {
        this.loading = false;
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async loadAllCompaniesSettlementResults() {
      const toastStore = useToastStore();
      try {
        this.loading = true;

        this.settlementResults =
          await useNuxtApp().$api.settlement.getAllCompaniesResults();
      } catch (error: any) {
        this.loading = false;
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async loadCompanysSettlementResultsByDate(cmp_id: number, date: string) {
      const toastStore = useToastStore();
      try {
        this.loading = true;
        if (!cmp_id) {
          throw new Error('No cmp_id found.');
        }
        if (!date) {
          throw new Error('No date found.');
        }

        // await new Promise((resolve) => setTimeout(resolve, 5000));

        this.dailyResults =
          await useNuxtApp().$api.settlement.getCompanysResultsByDate(
            cmp_id,
            date
          );
      } catch (error: any) {
        this.loading = false;
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
  },
});
