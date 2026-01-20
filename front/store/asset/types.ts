import { Asset, Node, Portfolio, TAssetStatus } from '~/types/assets';

export interface AssetState {
  loading: boolean;
  assets: Asset[];
  nodes: Node[];
  portfolios: Portfolio[];
  filters: {
    ast_status?: keyof typeof TAssetStatus;
    search: string; //todo: fix
  };
  modal: {
    type:
      | 'create'
      | 'update'
      | 'delete'
      | 'evaluate'
      | 'create.portfolio'
      | 'delete.portfolio'
      | 'edit.portfolio'
      | null; //todo: must make this an enum
    loading: boolean;
    status: boolean;
    item: any; //todo: fix type
  };
}

export interface AssetGetters {
  getAssetsAddresses(): Location[];
  getFilteredAssets(): Asset[];
}

export interface AssetActions {
  list(): void;
  listNodes(): void;

  listPortfolios(): void;
  listCompanyPortfolios(cmp_id: number): void;

  listCompanyAssets(cmp_id: number): void;
  registerAsset(cmp_id: number): void;
  updateAsset(cmp_id: number): void;
  deleteAsset(ast_id: number): void;
  updateAssetStatus(
    item: Asset,
    body: { accept?: boolean; reject?: boolean }
  ): void;

  createPortfolio(cmp_id: number): void;
  deletePortfolio(prtf_id: number): void;
  assignPortfolioToAsset(ast_id: number, prtf_id: number): void;
  unassignPortfolioToAsset(ast_id: number, prtf_id: number): void;
}
