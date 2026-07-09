import FetchFactory from '~/repository/factory';
import { Node } from '~/types/assets';

export class NodeModule extends FetchFactory<any> {
  private RESOURSE = '/nodes';
  async list(): Promise<Node[]> {
    //todo: fix type
    return await this.call('GET', `${this.RESOURSE}/list`);
  }
}
