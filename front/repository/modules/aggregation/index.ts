import FetchFactory from '~/repository/factory';

export class AggregationModule extends FetchFactory<any> {
  private RESOURCE = '/aggregated-curves';

  async getMtusCurves(mtu_id: number): Promise<any[]> {
    return await this.call('GET', `${this.RESOURCE}/mtu/${mtu_id}`);
  }
}
