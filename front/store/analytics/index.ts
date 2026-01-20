import { useToastStore } from '../toast';
import { AnalyticsActions, AnalyticsState } from './types';

export const useAnalyticsStore = defineStore<
  'analytics',
  AnalyticsState,
  any,
  AnalyticsActions
>('analytics', {
  state: () => ({
    loading: false,
    prices: [],
    quantity: [],
    welfare: [],
    totals: {},
  }),

  actions: {
    async fetchAnalyticsData() {
      const toastStore = useToastStore();

      try {
        this.loading = true;

        // // Call API to fetch analytics data
        const quantities =
          await useNuxtApp().$api.analytics.getTradedQuantitiesPerNode();

        const prices =
          await useNuxtApp().$api.analytics.getWeightedAveragePricePerNode();

        const welfare =
          await useNuxtApp().$api.analytics.getSocialWelfarePerNode();

        // Update state with received data
        this.prices = prices || [];
        this.quantity = quantities || [];
        this.welfare = welfare || [];
      } catch (error: any) {
        const errorMessage = error.data?.message || error.message;
        console.error('Failed to fetch analytics data:', errorMessage);
        toastStore.set_toast({ type: 'error', message: errorMessage });
      } finally {
        this.loading = false;
      }
    },
    async fetchTotalNumbers() {
      const toastStore = useToastStore();

      try {
        this.loading = true;
        const totals = await useNuxtApp().$api.analytics.getTotalNumber();

        this.totals = totals;
      } catch (error: any) {
        const errorMessage = error.data?.message || error.message;
        console.error('Failed to fetch analytics data:', errorMessage);
        toastStore.set_toast({ type: 'error', message: errorMessage });
      } finally {
        this.loading = false;
      }
    },
  },
});
