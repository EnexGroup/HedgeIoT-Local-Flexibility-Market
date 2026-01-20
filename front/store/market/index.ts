import useCurrentTime from '~/composables/currentTime';
import { Portfolio } from '~/types/assets';
import { useAuthStore } from '../auth';
import { useToastStore } from '../toast';
import { MarketActions, MarketState } from './types';

function getOrdersModalItemState() {
  return {
    ord_name: '',
    ord_direction: '',
    ord_product_type: '',
    ord_price_quantity_pairs: [{ price: 0, quantity: 0 }],
    ord_fk_ast_id: null,
    ord_fk_nd_id: null,
  };
}

export const useMarketStore = defineStore<
  'market',
  MarketState,
  any,
  MarketActions
>('market', {
  state: () => ({
    timeframes: {
      display: 'grid',
      loading: true,
      mtus: [],
      tradingWindows: [],
      selectedMtu: null,
      filters: {
        date: (() => {
          //fucntion to return todays date but on specific date
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          return today;
        })(),
        open: false,
      },
    },
    orders: {
      orders: [],
      aggregatedCurves: [],
      loading: true,

      modal: {
        type: 'create',
        mtu: null,

        item: getOrdersModalItemState(),
        loading: false,
        status: false,
        nodes: [],
        assets: [],
      },
    },
  }),
  getters: {
    // -- Timeframes Getters -- //
    getTDnMTUsDiagramData() {
      // Destructure the date filter for clarity
      const { date: filterDate } = this.timeframes.filters;

      // Filter trading windows by comparing dates (only year, month, and day)
      const items = this.timeframes.tradingWindows.filter((item: any) => {
        const itemDate = new Date(item?.twd_from);
        if (!filterDate || !itemDate) return true;

        return (
          filterDate.getFullYear() === itemDate.getFullYear() &&
          filterDate.getMonth() === itemDate.getMonth() &&
          filterDate.getDate() === itemDate.getDate()
        );
      });

      // Get timezone offset in milliseconds
      const timezoneOffset = new Date().getTimezoneOffset() * 60000;
      const finalMtu: any[] = [];
      const finalTD: any[] = [];

      let i = 0;
      // Iterate over filtered trading windows
      items.forEach((item: any) => {
        i++;
        // Get display time for the MTU
        const name = getDisplayTime(item?.twd_fk_mtu_id?.mtu_from);

        // Calculate the time ranges for trading window and MTU
        const tdY = [
          new Date(item.twd_from).getTime() - timezoneOffset,
          new Date(item.twd_to).getTime() - timezoneOffset,
        ];

        const mtuY = [
          new Date(item.twd_fk_mtu_id?.mtu_from).getTime() - timezoneOffset,
          new Date(item.twd_fk_mtu_id?.mtu_to).getTime() - timezoneOffset,
        ];

        // Push MTU data to finalMtu array
        finalMtu.push({
          x: `MTU ${i}`,
          y: mtuY,
          type: 'MTU',
        });
        // Push trading window data to finalTD array
        finalTD.push({
          x: `MTU ${i}`,
          y: tdY,
          type: 'Trading Window',
        });
      });

      // Combine MTU and trading window data into finalData array
      const finalData = [
        {
          name: 'MTU',
          data: finalMtu,
        },
        {
          name: 'Trading Window',
          data: finalTD,
        },
      ];

      // Return the final data for the diagram
      return finalData;
    },
    getMtus() {
      if (this.timeframes.filters.open) {
        const { currentTime } = useCurrentTime();
        return this.timeframes.mtus.filter(
          (item: any) =>
            currentTime.value > getDateTime(item?.tradingWindow?.twd_from) &&
            currentTime.value < getDateTime(item?.tradingWindow?.twd_to)
        );
      } else if (this?.timeframes?.filters?.date) {
        return this.timeframes.mtus.filter((item: any) => {
          const d1 = this?.filters?.date;
          const d2 = new Date(item?.mtu_from);
          if (!d1 || !d2) return true;
          return (
            d1.getFullYear() === d2.getFullYear() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getDate() === d2.getDate()
          );
        });
      }
      return this.mtus;
    },
  },
  actions: {
    // --- Timeframes Actions --- //
    async listTradingWindows(from, to) {
      const toastStore = useToastStore();

      try {
        this.timeframes.loading = true;
        this.timeframes.tradingWindows =
          await useNuxtApp().$api.timeframe.listTradingWindows(from, to);
        this.timeframes.loading = false;
      } catch (error: any) {
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      }
    },
    async listMtus(date) {
      const toastStore = useToastStore();

      try {
        this.timeframes.loading = true;
        this.timeframes.mtus = await useNuxtApp().$api.timeframe.listMtus(date);
        this.timeframes.loading = false;
      } catch (error: any) {
        toastStore.set_toast({ type: 'error', message: error.message });
        console.error(error);
      }
    },
    async loadMtu(id) {
      const authStore = useAuthStore();
      const toastStore = useToastStore();
      try {
        this.orders.loading = true;
        const mtu = await useNuxtApp().$api.timeframe.loadMtu(id);
        this.timeframes.selectedMtu = mtu;
      } catch (error: any) {
        const errorMessage = error.data?.message || error.message;
        console.error('Failed to edit order:', errorMessage);
        toastStore.set_toast({ type: 'error', message: errorMessage });
      } finally {
        this.orders.loading = false;
      }
    },
    // ---- Timeframes --- //
    async loadPortfoliosAndNode() {
      const authStore = useAuthStore();

      try {
        this.orders.modal.loading = true;

        if (!authStore.user?.usr_company?.cmp_role) {
          throw new Error(
            'No Company found. Something is wrong with the login'
          );
        }

        // const cmp_role = authStore.user.usr_company.cmp_role;

        if (authStore.isSystemOperator) {
          //todo: list only nodes for DSO
          const nodes = await useNuxtApp().$api.nodes.list();
          this.orders.modal.nodes = nodes;
        } else if (authStore.isFSP) {
          //todo: List FSPs Asset but nodes of those fsps
          if (!authStore.user?.usr_company?.cmp_id) {
            throw new Error(
              'No Company found. Something is wrong with the login'
            );
          }
          const cmp_id = authStore.user.usr_company.cmp_id;

          //! For FSP we must load all portfolios of the company and not all the portfolios//
          const portfolios =
            await useNuxtApp().$api.portfolio.listCompanyPortfolios(cmp_id);
          this.orders.modal.portfolios = portfolios;
          this.orders.modal.nodes = Array.from(
            portfolios.map((portfolio: Portfolio) => portfolio.prtf_node)
          );
        } else {
          //todo: for operator list all active assets and nodes //
          const portfolios = await useNuxtApp().$api.portfolio.list(); //todo: add enum
          this.orders.modal.portfolios = portfolios;
          this.orders.modal.nodes = Array.from(
            portfolios.map((portfolio: Portfolio) => portfolio.prtf_node)
          );
        }

        this.orders.modal.nodes = Array.from(
          new Map(
            this.orders.modal.nodes.map((node) => [node.nd_id, node])
          ).values()
        );
      } catch (error: any) {
        console.error(error);
      } finally {
        this.orders.modal.loading = false;
      }
    },
    async listMTUsOrders(mtu: number) {
      const authStore = useAuthStore();

      this.orders.modal.loading = true;
      try {
        if (authStore.isAdmin) {
          //todo: list all orders with company names //
          //todo: only my orders with ord_name
          const orders = await useNuxtApp().$api.orders.listOrders([mtu]);
          this.orders.orders = orders;
        } else {
          //todo: list company's orders only with ord_name
          if (!authStore.user?.usr_company?.cmp_id) {
            throw new Error(
              'No Company found. Something is wrong with the login'
            );
          }
          const cmpId = authStore.user.usr_company.cmp_id;
          const orders = await useNuxtApp().$api.orders.listOrders(
            [mtu],
            cmpId
          );
          this.orders.orders = orders;
        }
      } catch (error) {
        console.error('Failed to list MTUs orders:', error);
      } finally {
        this.orders.loading = false;
      }
    },
    closeCreateOrEditModal() {
      this.orders.modal.item = getOrdersModalItemState();
      this.orders.modal.status = false;
      this.orders.modal.loading = false;
    },
    async submitOrder() {
      const authStore = useAuthStore();
      const toastStore = useToastStore();

      try {
        // this.orders.modal.loading = true;
        this.orders.modal.loading = true;

        if (!this.orders.modal.item) {
          throw new Error('No order to submit');
        }

        if (!authStore.user?.usr_company?.cmp_id) {
          throw new Error(
            'No Company found. Something is wrong with the login'
          );
        }

        let res;
        if (authStore.isAdmin) {
          if (!this.orders.modal.item?.ord_fk_cmp_id) {
            throw new Error('No Company found for the order');
          }
          res = await useNuxtApp().$api.orders.createOrder({
            ...this.orders.modal.item,
            ord_fk_mtu_id: this.orders.modal.mtu.mtu_id,
          });
        } else {
          res = await useNuxtApp().$api.orders.createOrder({
            ...this.orders.modal.item,
            ord_fk_mtu_id: this.orders.modal.mtu.mtu_id,
            ord_fk_cmp_id: authStore.user.usr_company.cmp_id,
          });
        }

        toastStore.set_toast({
          type: 'success',
          message: `Order ${res.ord_name} submitted successfully`,
        });
      } catch (error: any) {
        const errorMessage = error.data?.message || error.message;
        console.error('Failed to submit order:', errorMessage);
        toastStore.set_toast({ type: 'error', message: errorMessage });
      } finally {
        // Bring Modal object to an initial state %like% //
        this.orders.modal.item = getOrdersModalItemState();
        this.orders.modal.status = false;
        this.orders.modal.loading = false;
      }
    },
    async editOrder() {
      const authStore = useAuthStore();
      const toastStore = useToastStore();

      try {
        // this.orders.modal.loading = true;
        this.orders.modal.loading = true;

        if (!this.orders.modal.item) {
          throw new Error('No order to submit');
        }

        if (!authStore.user?.usr_company?.cmp_id) {
          throw new Error(
            'No Company found. Something is wrong with the login'
          );
        }

        if (!this.orders.modal.mtu?.mtu_id) {
          throw new Error('No MTU found. Something is wrong with the modal');
        }

        const { ord_id, ...rest } = this.orders.modal.item;

        if (!ord_id) {
          throw new Error('No order id to edit');
        }

        let res;
        if (authStore.isAdmin) {
          if (!this.orders.modal?.item?.cmp_id) {
            throw new Error('No Company found for the order');
          }

          res = await useNuxtApp().$api.orders.updateOrder(ord_id, {
            ...rest,
            ord_fk_mtu_id: this.orders.modal.mtu.mtu_id,
          });
        } else {
          res = await useNuxtApp().$api.orders.updateOrder(ord_id, {
            ...rest,
            ord_fk_mtu_id: this.orders.modal.mtu.mtu_id,
            ord_fk_cmp_id: authStore.user.usr_company.cmp_id,
          });
        }

        // Update the order in this.orders.orders
        const index = this.orders.orders.findIndex(
          (order) => order.ord_id === ord_id
        );
        if (index !== -1) {
          this.orders.orders[index] = res;
        }

        toastStore.set_toast({
          type: 'success',
          message: `Order ${res.ord_name} edited successfully`,
        });
      } catch (error: any) {
        const errorMessage = error.data?.message || error.message;
        console.error('Failed to edit order:', errorMessage);
        toastStore.set_toast({ type: 'error', message: errorMessage });
      } finally {
        // Bring Modal object to an initial state %like% //
        this.orders.modal.item = getOrdersModalItemState();
        this.orders.modal.status = false;
        this.orders.modal.loading = false;
      }
    },
    async deleteOrder() {
      const authStore = useAuthStore();
      const toastStore = useToastStore();

      try {
        this.orders.modal.loading = true;

        if (!this.orders.modal.item) {
          throw new Error('No order to submit');
        }

        if (!authStore.user?.usr_company?.cmp_id) {
          throw new Error(
            'No Company found. Something is wrong with the login'
          );
        }

        const { ord_id, ...rest } = this.orders.modal.item;

        if (!ord_id) {
          throw new Error('No order id to delete');
        }
        const res = await useNuxtApp().$api.orders.deleteOrder(ord_id);

        // Remove the deleted order from this.orders.orders
        this.orders.orders = this.orders.orders.filter(
          (order) => order.ord_id !== ord_id
        );

        toastStore.set_toast({
          type: 'success',
          message: `Order deleted successfully`,
        });
      } catch (error: any) {
        console.error('Failed to delete order:', error.message);
        toastStore.set_toast({ type: 'error', message: error.message });
      } finally {
        // Bring Modal object to an initial state %like% //
        this.orders.modal.item = getOrdersModalItemState();
        this.orders.modal.status = false;
        this.orders.modal.loading = false;
      }
    },

    // Aggregated Curves //
    async listMtusAggrCurves(mtu_id) {
      const toastStore = useToastStore();
      try {
        this.orders.loading = true;
        this.orders.aggregatedCurves =
          await useNuxtApp().$api.aggregation.getMtusCurves(mtu_id);
      } catch (error: any) {
        const errorMessage = error.data?.message || error.message;
        console.error('Failed to fetch Aggregated curves:', errorMessage);
        toastStore.set_toast({ type: 'error', message: errorMessage });
      } finally {
        this.orders.loading = false;
      }
    },
  },
});
