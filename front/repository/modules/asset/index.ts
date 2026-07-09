import FetchFactory from '~/repository/factory';
import { Asset } from '~/types/assets';

export class AssetModule extends FetchFactory<any> {
  //todo: fix types
  private RESOURCE = '/asset';

  async list(status?: string): Promise<Asset[]> {
    if (status) {
      return await this.call('GET', `${this.RESOURCE}/list?status=${status}`);
    }
    return await this.call('GET', `${this.RESOURCE}/list`);
  }

  async listCompanysAssets(cmp_id: number, status?: string): Promise<Asset[]> {
    if (status) {
      return await this.call(
        'GET',
        `${this.RESOURCE}/company/${cmp_id}?status=${status}`
      );
    }
    return await this.call('GET', `${this.RESOURCE}/company/${cmp_id}`);
  }

  async registerAsset(cmp_id: number, asset: Asset): Promise<Asset> {
    return await this.call('POST', `${this.RESOURCE}/company/${cmp_id}`, asset);
  }

  async updateAsset(ast_id: number, asset: Partial<Asset>): Promise<Asset> {
    return await this.call('PATCH', `${this.RESOURCE}/${ast_id}`, asset);
  }

  async updateAssetStatus(
    ast_id: number,
    body: { accept?: boolean; reject?: boolean }
  ): Promise<Asset> {
    return await this.call('PATCH', `${this.RESOURCE}/${ast_id}/status`, body);
  }

  async deleteAsset(ast_id: number) {
    return await this.call('DELETE', `${this.RESOURCE}/${ast_id}`);
  }
}
