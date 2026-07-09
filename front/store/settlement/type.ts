import { Order } from '~/types/orders';
import {
  AllCompaniesSettlementResults,
  DailySettlementResults,
  SettlementResults,
} from '~/types/settlement';

export interface SettlementState {
  loading: boolean;
  settlementResults: SettlementResults[] | AllCompaniesSettlementResults[];
  dailyResults: DailySettlementResults | {};
  filters: {
    search: string | null;
  };
}

export interface SettlementGetters {
  getOrdersByFilter(state: SettlementState): Order[];
}

export interface SettlementActions {
  loadCompanysSettlementResults(cmp_id: number): void;
  loadAllCompaniesSettlementResults(): void;
  loadCompanysSettlementResultsByDate(cmp_id: number, date: string): void;
}
