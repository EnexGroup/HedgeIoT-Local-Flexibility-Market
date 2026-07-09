import FetchFactory from '../../factory';

//todo: fix typesS
export class AuthModule extends FetchFactory<any> {
  //todo: fix types
  private RESOURCE = '/auth';

  async login(credentials: any): Promise<any> {
    //todo: fix types
    return await this.call('POST', `${this.RESOURCE}/login`, credentials);
  }

  async register(account: any): Promise<any> {
    //todo: fix types
    return await this.call('POST', `${this.RESOURCE}/register`, account);
  }

  async logout(): Promise<any> {
    //todo: fix types
    return await this.call('POST', `${this.RESOURCE}/logout`);
  }

  async refresh(): Promise<any> {
    //todo: fix this type
    // return await this.call('GET',`${this.RESOURCE}/refresh`) //! important: fix this
  }
}
