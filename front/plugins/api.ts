import type { FetchOptions } from 'ofetch';
import { $fetch } from 'ofetch';
import {
  AnalyticsModule,
  AssetModule,
  AuthModule,
  CompanyModule,
  NodeModule,
  NotificationsModule,
  OrdersModule,
  RolesModule,
  TimeframeModule,
  UsersModule,
} from '~/repository/modules';
import { AggregationModule } from '~/repository/modules/aggregation';
import { PortfolioModule } from '~/repository/modules/portfolio';
import { SettlementModule } from '~/repository/modules/settlement';

/** ApiInstance interface provides us with good typing */
interface IApiInstance {
  auth: AuthModule;
  roles: RolesModule;
  users: UsersModule;
  company: CompanyModule;
  asset: AssetModule;
  nodes: NodeModule;
  timeframe: TimeframeModule;
  orders: OrdersModule;
  aggregation: AggregationModule;
  portfolio: PortfolioModule;
  analytics: AnalyticsModule;
  notifications: NotificationsModule;
  settlement: SettlementModule;
}

export default defineNuxtPlugin((nuxtApp) => {
  //! Keep the base url /api cause we want the proxy to work and redirect to proper address//
  const fetchOptions: FetchOptions = {
    baseURL: '/api',
  };

  /** create a new instance of $fetcher with custom option */
  const apiFetcher = $fetch.create(fetchOptions);

  /** an object containing all repositories we need to expose */
  const modules: IApiInstance = {
    auth: new AuthModule(apiFetcher),
    roles: new RolesModule(apiFetcher),
    users: new UsersModule(apiFetcher),
    company: new CompanyModule(apiFetcher),
    asset: new AssetModule(apiFetcher),
    nodes: new NodeModule(apiFetcher),
    timeframe: new TimeframeModule(apiFetcher),
    orders: new OrdersModule(apiFetcher),
    aggregation: new AggregationModule(apiFetcher),
    portfolio: new PortfolioModule(apiFetcher),
    analytics: new AnalyticsModule(apiFetcher),
    notifications: new NotificationsModule(apiFetcher),
    settlement: new SettlementModule(apiFetcher),
  };

  return {
    provide: {
      api: modules,
    },
  };
});
