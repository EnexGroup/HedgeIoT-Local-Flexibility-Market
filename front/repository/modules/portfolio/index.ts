import FetchFactory from '~/repository/factory';

export class PortfolioModule extends FetchFactory<any> {
  private RESOURCE = '/portfolio';

  async list(): Promise<any> {
    return await this.call('GET', `${this.RESOURCE}/list`);
  }

  async listCompanyPortfolios(cmp_id: number): Promise<any> {
    return await this.call('GET', `${this.RESOURCE}/company/${cmp_id}`);
  }

  async delete(prft_id: number): Promise<any> {
    return await this.call('DELETE', `${this.RESOURCE}/${prft_id}`);
  }

  async create(data: any): Promise<any> {
    return await this.call('POST', this.RESOURCE, data);
  }

  async assignAssets(prft_id: number, data: number[]): Promise<any> {
    return await this.call(
      'POST',
      `${this.RESOURCE}/portfolio/${prft_id}/assets/assign`,
      data
    );
  }

  async unassignAssets(prft_id: number, data: number[]): Promise<any> {
    return await this.call(
      'POST',
      `${this.RESOURCE}/portfolio/${prft_id}/assets/unassign`,
      data
    );
  }
}
