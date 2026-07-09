import { Role } from '~/types/auth';
import FetchFactory from '../../factory';

export class RolesModule extends FetchFactory<any> { //todo: fix types
  private RESOURCE = '/roles';

  async list(): Promise<Role[]> {
    return await this.call('GET', `${this.RESOURCE}`);
  } 

}
