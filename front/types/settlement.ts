import { Company } from './auth';
import { Order } from './orders';

export interface SettlementResults {
  stlrs_id: number;
  stlrs_reference_day: string;
  stlrs_quantity_buy: number;
  stlrs_quantity_sell: number;
  stlrs_total_daily_amount: number;
  stlrs_date_created: string;
  stlrs_date_updated: string;
}

export interface AllCompaniesSettlementResults extends Company {
  settlement_results: SettlementResults[];
}

export interface DailySettlementResults {
  date?: string;
  total_settlement?: number;
  orders?: Order[];
}
