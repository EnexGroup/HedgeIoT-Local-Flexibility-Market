import FetchFactory from '~/repository/factory';
import { DailySettlementResults } from '~/types/settlement';

export class SettlementModule extends FetchFactory<any> {
  private RESOURCE = '/settlement';

  async getCompanysResults(cmp_id: number): Promise<any[]> {
    return await this.call('GET', `${this.RESOURCE}/results/company/${cmp_id}`);
  }

  async getCompanysResultsByDate(
    cmp_id: number,
    date: string
  ): Promise<DailySettlementResults[]> {
    return await this.call(
      'GET',
      `${this.RESOURCE}/results/company/${cmp_id}?date=${date}`
    );
  }

  async getAllCompaniesResults(): Promise<any[]> {
    return await this.call('GET', `${this.RESOURCE}/results/all`);
  }
}
