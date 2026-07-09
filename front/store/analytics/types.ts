export interface AnalyticsState {
  loading: boolean;
  prices: number[];
  quantity: number[];
  welfare: number[];
}

export interface AnalyticsActions {
  fetchAnalyticsData(): Promise<void>;
  fetchTotalNumbers(): Promise<void>;
}
