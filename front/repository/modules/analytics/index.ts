import FetchFactory from '~/repository/factory';

export class AnalyticsModule extends FetchFactory<any> {
  private RESOURCE = 'analytics';

  async getTradedQuantitiesPerNode(): Promise<any[]> {
    return await this.call('GET', `${this.RESOURCE}/trade/quantities`);
  }

  async getWeightedAveragePricePerNode(): Promise<any[]> {
    return await this.call('GET', `${this.RESOURCE}/trade/prices`);
  }

  async getSocialWelfarePerNode(): Promise<any[]> {
    return await this.call('GET', `${this.RESOURCE}/trade/welfare`);
  }

  async getTotalNumber(): Promise<any[]> {
    return await this.call('GET', `${this.RESOURCE}/totals`);
  }
}
