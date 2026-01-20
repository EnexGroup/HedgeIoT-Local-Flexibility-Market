import { Asset } from '~/types/assets';
import { useToastStore } from '../toast';
import { AssetActions, AssetState } from './types';

export const useAssetStore = defineStore<
  'asset',
  AssetState,
  any,
  AssetActions
>('asset', {
  state: () => ({
    loading: true,
    assets: [],
    nodes: [],
    portfolios: [],
    filters: {
      ast_status: null,
      search: '',
    },
    modal: {
      type: null,
      loading: true,
      status: false,
      item: {},
    },
  }),

  getters: {
    getAssettsAddresses() {
      return this.assets.map((item: any) => ({
        lat: Number(item?.ast_address?.lc_lat) ?? null,
        lng: Number(item?.ast_address?.lc_lng) ?? null,
      }));
    },
    getfilteredAssets() {
      return this.assets.filter((asset: Asset) => {
        if (
          this.filters.ast_status &&
          asset.ast_status !== this.filters.ast_status
        ) {
          return false;
        }
        if (this.filters.search) {
          if (
            !asset.ast_company.cmp_name
              ?.toLowerCase()
              .includes(this.filters.search.toLowerCase()) &&
            !asset.ast_portfolio?.prtf_name
              ?.toLowerCase()
              .includes(this.filters.search.toLowerCase()) &&
            !asset.ast_node.nd_name
              ?.toLowerCase()
              .includes(this.filters.search.toLowerCase()) &&
            !asset.ast_node.nd_unique_identifier
              ?.toLowerCase()
              .includes(this.filters.search.toLowerCase()) &&
            !asset.ast_metering_point_id
              ?.toLowerCase()
              .includes(this.filters.search.toLowerCase())
          ) {
            return false;
          }
        }

        return true;
      });
    },
  },
  actions: {
    async list() {
      try {
        const assets = await useNuxtApp().$api.asset.list();

        this.assets = assets;
        this.loading = false;
      } catch (error) {}
    },
    async listNodes() {
      try {
        this.loading = true;
        const nodes = await useNuxtApp().$api.nodes.list();

        this.nodes = nodes;
        this.loading = false;
      } catch (error) {}
    },
    async listPortfolios() {
      try {
        this.loading = true;
        const portfolios = await useNuxtApp().$api.portfolio.list();

        this.portfolios = portfolios;
        this.loading = false;
      } catch (error) {}
    },
    async listCompanyPortfolios(cmp_id) {
      const toastStore = useToastStore();
      try {
        this.loading = true;

        const portfolios =
          await useNuxtApp().$api.portfolio.listCompanyPortfolios(cmp_id);
        this.portfolios = portfolios;

        this.loading = false;
      } catch (error: any) {
        const errorMessage = error.data?.message || error.message;
        toastStore.set_toast({
          type: 'error',
          message: `POST: portfolio Error: ` + errorMessage,
        });
      }
    },
    async listCompanyAssets(cmp_id) {
      try {
        const assets = await useNuxtApp().$api.asset.listCompanysAssets(cmp_id);

        this.assets = assets;
        this.loading = false;
      } catch (error) {}
    },
    async registerAsset(cmp_id: number) {
      const toastStore = useToastStore();
      try {
        this.loading = true;
        if (Object.keys(this.modal.item).length === 0) {
          throw new Error('Asset hasnt populated correctly');
        }

        if (!cmp_id) {
          throw new Error('Company Id does not defined');
        }

        const newAsset = await useNuxtApp().$api.asset.registerAsset(cmp_id, {
          ...this.modal.item,
          ast_capacity: +this.modal.item.ast_capacity,
        });

        this.assets.push(newAsset);

        toastStore.set_toast({
          type: 'success',
          message: `Asset with id ${newAsset.ast_id} created successfully`,
        });
        this.loading = false;
        this.modal.status = false;
        this.modal.type = null;
      } catch (error: any) {
        const errorMessage = error.data?.message || error.message;
        toastStore.set_toast({
          type: 'error',
          message: `POST: asset/company/ Error: ` + errorMessage,
        });
        console.error(error);
        this.loading = false;
        this.modal.status = false;
        this.modal.type = null;
      }
    },
    async updateAsset(cmp_id) {
      const toastStore = useToastStore();

      try {
        this.loading = true;

        if (Object.keys(this.modal.item).length === 0) {
          throw new Error('Asset hasnt populated correctly');
        }

        if (!this.modal.item?.ast_id) {
          throw new Error('Asset Id has not defined');
        }

        const { ast_id, ...asset } = this.modal.item;
        const updatedAsset = await useNuxtApp().$api.asset.updateAsset(
          ast_id,
          asset
        );

        //update asset//
        const index = this.assets.findIndex(
          (asset) => asset.ast_id === updatedAsset.ast_id
        );

        this.assets[index] = { ...this.assets[index], ...updatedAsset };

        toastStore.set_toast({
          type: 'success',
          message: `Asset with id ${this.modal.item?.ast_id} updated successfully`,
        });
        this.loading = false;
        this.modal.status = false;
        this.modal.type = null;
      } catch (error: any) {
        toastStore.set_toast({
          type: 'error',
          message: `PATCH: asset/ Error: ` + error.message,
        });
        console.error(error);
        this.loading = false;
        this.modal.status = false;
        this.modal.type = null;
      }
    },
    async deleteAsset(ast_id) {
      const toastStore = useToastStore();

      try {
        this.loading = true;
        await useNuxtApp().$api.asset.deleteAsset(ast_id);

        this.assets = this.assets.filter((asset) => asset.ast_id !== ast_id);
        toastStore.set_toast({
          type: 'success',
          message: `Asset with id ${ast_id} deleted successfully`,
        });

        this.modal.status = false;
        this.modal.type = null;
        this.loading = false;
      } catch (error: any) {
        toastStore.set_toast({
          type: 'error',
          message: `DELETE: asset/${ast_id} Error: ` + error.message,
        });
        console.error(error);
        this.loading = false;
        this.modal.status = false;
        this.modal.type = null;
      }
    },
    async updateAssetStatus(asset, body) {
      const toastStore = useToastStore();

      try {
        this.loading = true;

        if (!asset?.ast_id) {
          throw new Error(`Cannot find Asset ID`);
        }

        const updatedAsset = await useNuxtApp().$api.asset.updateAssetStatus(
          asset.ast_id,
          {
            ...body,

            ...{
              ast_activation_test: asset.ast_activation_test,
              ast_telemetered: asset.ast_telemetered,
              ast_submetered: asset.ast_submetered,
              ast_test: asset.ast_test,
            },
          }
        );
        const index = this.assets.findIndex(
          (asset) => asset.ast_id === updatedAsset.ast_id
        );

        this.modal.status = false;
        this.modal.type = null;

        this.assets[index] = { ...this.assets[index], ...updatedAsset };

        this.loading = false;
      } catch (error: any) {
        toastStore.set_toast({
          type: 'error',
          message:
            `PATCH: asset/${asset?.ast_id}/status Error: ` + error.message,
        });
        console.error(error);
        this.loading = false;
      }
    },
    async createPortfolio() {
      const toastStore = useToastStore();
      try {
        this.loading = true;
        if (Object.keys(this.modal.item).length === 0) {
          throw new Error('Portfolio has not been populated correctly');
        }
        const newPortfolio = await useNuxtApp().$api.portfolio.create(
          this.modal.item
        );
        this.portfolios.push(newPortfolio);
        toastStore.set_toast({
          type: 'success',
          message: `Portfolio with id ${newPortfolio.prtf_id} created successfully`,
        });
        this.loading = false;
        this.modal.status = false;
        this.modal.type = null;
      } catch (error: any) {
        const errorMessage = error.data?.message || error.message;
        toastStore.set_toast({
          type: 'error',
          message: `POST: portfolio Error: ` + errorMessage,
        });
        console.error(error);
        this.loading = false;
        this.modal.status = false;
        this.modal.type = null;
      }
    },
    async deletePortfolio(prtf_id) {
      const toastStore = useToastStore();
      try {
        this.loading = true;
        await useNuxtApp().$api.portfolio.delete(prtf_id);

        await this.listPortfolios();
        toastStore.set_toast({
          type: 'success',
          message: `Portfolio with id ${prtf_id} deleted successfully`,
        });
        this.modal.status = false;
        this.modal.type = null;
        this.loading = false;
      } catch (error: any) {
        const errorMessage = error.data?.message || error.message;
        toastStore.set_toast({
          type: 'error',
          message: `DELETE: portfolio/${prtf_id} Error: ` + errorMessage,
        });
        console.error(error);
      }
    },
    async assignPortfolioToAsset(ast_id, prtf_id) {
      // This function called from the menu on tableAssets and
      // it assigns a portfolio to an asset
      console.log('assetStore.assignPortfolioToAsset', ast_id, prtf_id);

      const toastStore = useToastStore();
      try {
        this.loading = true;
        const portfolio = await useNuxtApp().$api.portfolio.assignAssets(
          prtf_id,
          [ast_id]
        );

        // Update portfolio on asaset
        this.assets = this.assets.map((asset) => {
          if (asset.ast_id === ast_id) {
            asset.ast_portfolio = portfolio;
          }
          return asset;
        });
        //update portfolio on portfolio
        const portfolioIndex = this.portfolios.findIndex(
          (p: any) => p.prtf_id === portfolio.prtf_id
        );
        if (portfolioIndex !== -1) {
          this.portfolios[portfolioIndex] = portfolio;
        }

        toastStore.set_toast({
          type: 'success',
          message: `Portfolio assigned to asset successfully`,
        });
        this.loading = false;
      } catch (error) {
        console.log(error);
      }
    },
    async unassignPortfolioToAsset(ast_id, prtf_id) {
      // This function called from the menu on tableAssets and
      // it unassigns a portfolio from an asset
      console.log('assetStore.unassignPortfolioToAsset', ast_id, prtf_id);

      const toastStore = useToastStore();
      try {
        this.loading = true;
        const portfolio = await useNuxtApp().$api.portfolio.unassignAssets(
          prtf_id,
          [ast_id]
        );

        // Update portfolio on asaset
        this.assets = this.assets.map((asset) => {
          if (asset.ast_id === ast_id) {
            asset.ast_portfolio = null;
          }
          return asset;
        });
        //update portfolio on portfolio
        const portfolioIndex = this.portfolios.findIndex(
          (p: any) => p.prtf_id === portfolio.prtf_id
        );
        if (portfolioIndex !== -1) {
          this.portfolios[portfolioIndex] = portfolio;
        }

        toastStore.set_toast({
          type: 'success',
          message: `Portfolio unassigned from asset successfully`,
        });
        this.loading = false;
      } catch (error) {
        console.log(error);
      }
    },
  },
});
