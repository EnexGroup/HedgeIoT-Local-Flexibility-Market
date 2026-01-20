import FetchFactory from '~/repository/factory';
import { User } from '~/types/auth';

export class UsersModule extends FetchFactory<any> {
  private RESOURCE = '/users';

  async list(): Promise<User[]> {
    return await this.call('GET', `${this.RESOURCE}`);
  }

  async create(
    cmp_id: number,
    data: { usr_name: string; usr_email: string; password: string }
  ): Promise<User> {
    return await this.call('POST', `${this.RESOURCE}/company/${cmp_id}`, data);
  }

  async edit(userId: number, user: Partial<User>): Promise<User> {
    return await this.call('PATCH', `${this.RESOURCE}/${userId}`, user);
  }

  async delete(userId: number): Promise<any> {
    return await this.call('DELETE', `${this.RESOURCE}/${userId}`);
  } //todo: maybe usefull to return rest on User[]
}
