import FetchFactory from '~/repository/factory';

export class TimeframeModule extends FetchFactory<any> {
  private RESOURCE = '/timeframe';

  async listTradingWindows(from?: string, to?: string): Promise<any[]> {
    // Constructing the query parameters
    let query = '';
    if (from && to) {
      query = `?from=${from || ''}&to=${to || ''}`;
    } else if (from) {
      query = `?from=${from || ''}`;
    } else if (to) {
      query = `?to=${to || ''}`;
    }

    return await this.call(
      'GET',
      `${this.RESOURCE}/trading-windows/list${query}`
    );
  }

  async listMtus(date: string): Promise<any[]> {
    let query = '';
    if (date) {
      query = `?date=${date || ''}`;
    }

    return await this.call('GET', `${this.RESOURCE}/mtus/list${query}`);
  }

  async loadMtu(id: number): Promise<any> {
    return await this.call('GET', `${this.RESOURCE}/mtus/${id}`);
  }
}
