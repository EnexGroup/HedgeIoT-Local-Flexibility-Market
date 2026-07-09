import { Company } from '~/types/auth';
import FetchFactory from '../../factory';

export class CompanyModule extends FetchFactory<any> {
  //todo: fix types

  private RESOURCE = '/company';

  async list(): Promise<Company[]> {
    return await this.call('GET', `${this.RESOURCE}/list`);
  }

  async getCompanyInfo(companyId: number): Promise<Company> {
    return await this.call('GET', `${this.RESOURCE}/${companyId}`);
  }

  async editCompanyInfo(
    cmp_id: number,
    company: Partial<Company>
  ): Promise<Company> {
    return await this.call('PATCH', `${this.RESOURCE}/${cmp_id}`, company);
  }

  async deleteCompany(cmp_id: number): Promise<any> {
    return await this.call('DELETE', `${this.RESOURCE}/${cmp_id}`);
  }

  async changeCompanyStatus(
    cmp_id: number,
    body: { accept?: boolean; reject?: boolean; pending?: boolean }
  ) {
    return await this.call(
      'PATCH',
      `${this.RESOURCE}/${cmp_id}/change-status`,
      body
    );
  }
}
