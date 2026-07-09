import { Node, Portfolio } from '~/types/assets';
import { Order } from '~/types/orders';

//! This is a super Storage that contains multiple stores combined //
// --- TIMEFRAMES --- //
export interface TimeframeState {
  display: 'grid' | 'diagram';
  loading: boolean;
  mtus: any[]; //todo: fix this type
  tradingWindows: any[]; //todo: fix this type
  selectedMtu: any; //todo: fix this type
  filters: {
    date: any; //todo: fix type
    open: any; //todo: fix type
  };
}

// --- ORDERS --- //
export interface OrdersState {
  orders: Order[];
  aggregatedCurves: any[]; //todo fix type
  loading: boolean;
  modal: {
    mtu: any; //todo: fix this type
    type: 'create' | 'edit' | 'delete' | 'preview'; //todo: fix enum for that
    item: Order | null;
    loading: boolean;
    status: boolean;
    nodes: Node[];
    portfolios: Portfolio[];
  };
}

export interface MarketState {
  timeframes: TimeframeState;
  orders: OrdersState;
}

export interface MarketGetters {
  getTDnMTUsDiagramData(): any; //todo fix
  getMtus(): any; //todo: fix type
}

export interface MarketActions {
  //Timeframes; //
  listTradingWindows(from: string, to: string): void;
  listMtus(from: string, to: string): void;
  loadMtu(id: number): void;
  loadPortfoliosAndNode(): void; //todo: fix type
  //Orders; //
  listMTUsOrders(mtu: number): void;
  closeCreateOrEditModal(): void;
  submitOrder(): void;
  editOrder(): void;
  deleteOrder(): void;

  // Aggregated Curves //
  listMtusAggrCurves(mtu: number): void;
}
