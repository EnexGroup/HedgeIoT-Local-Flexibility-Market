import FetchFactory from '~/repository/factory';
import { Order } from '~/types/orders';

export class OrdersModule extends FetchFactory<any> {
  private RESOURCE = '/order';

  async listOrders(mtu_ids?: number[], cmpId?: number): Promise<Order[]> {
    let query = '';
    const params = new URLSearchParams();

    if (mtu_ids) {
      params.append('mtu_ids', mtu_ids.join(','));
    }

    if (cmpId) {
      params.append('cmpId', cmpId.toString());
    }

    query = `?${params.toString()}`;
    return await this.call('GET', `${this.RESOURCE}/list${query}`);
  }

  async createOrder(data: Order): Promise<Order> {
    return await this.call('POST', `${this.RESOURCE}/`, data);
  }

  async updateOrder(ord_id: number, data: Partial<Order>): Promise<Order> {
    //! Mistaken
    return await this.call('PATCH', `${this.RESOURCE}/${ord_id}`, data);
  }

  async deleteOrder(ord_id: number): Promise<void> {
    return await this.call('DELETE', `${this.RESOURCE}/${ord_id}`);
  }
}
