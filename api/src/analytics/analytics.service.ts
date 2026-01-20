import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { Node } from '../node/node.entity';
import { Order } from '../orders/order.entity';
import { MTUEntity } from '../timeframes/entities/mtu.entity';

@Injectable()
export class AnalyticsService {
  logger: Logger;

  constructor(
    @InjectRepository(MTUEntity)
    private mtuReposiory: Repository<MTUEntity>,
    @InjectRepository(Node)
    private nodeRepository: Repository<Node>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {
    this.logger = new Logger(AnalyticsService.name);
  }

  //! Theese function works initialy for the day before.

  async getTradedQuantitiesPerNode() {
    const nodes = await this.nodeRepository.find();
    const mtus = await this._getLastDaysMtu();

    const results = nodes.reduce((acc, node) => {
      acc[node.nd_id] = Array(mtus.length).fill(0);
      return acc;
    }, {});

    mtus.forEach((mtu, index) => {
      const orders = mtu.orders;
      orders.forEach((order) => {
        const nodeId = order.ord_node.nd_id;

        results[nodeId][index] += order.ord_clearing_quantity;
      });
    });

    return results;
  }

  async getWeightedAveragePricePerNode() {
    const nodes = await this.nodeRepository.find();
    const mtus = await this._getLastDaysMtu();
    // Use 0 instead of null for initialization
    const results = nodes.reduce((acc, node) => {
      acc[node.nd_id] = Array(mtus.length).fill(0);
      return acc;
    }, {});

    mtus.forEach((mtu, index) => {
      // Track total price and quantity per node per MTU
      const nodeTotals: Record<
        string,
        { totalPrice: number; totalQuantity: number }
      > = {};
      mtu.orders.forEach((order) => {
        const nodeId = order.ord_node.nd_id;
        if (!nodeTotals[nodeId]) {
          nodeTotals[nodeId] = { totalPrice: 0, totalQuantity: 0 };
        }
        nodeTotals[nodeId].totalPrice +=
          Number(order.ord_clearing_price) *
          Number(order.ord_clearing_quantity);
        nodeTotals[nodeId].totalQuantity += Number(order.ord_clearing_quantity);
      });
      Object.entries(nodeTotals).forEach(
        ([nodeId, { totalPrice, totalQuantity }]) => {
          results[nodeId][index] = totalQuantity
            ? totalPrice / totalQuantity
            : 0;
        },
      );
    });

    return results;
  }

  async getSocialWelfarePerNode() {
    const nodes = await this.nodeRepository.find();
    const mtus = await this._getLastDaysMtu();
    const results = nodes.reduce((acc, node) => {
      acc[node.nd_id] = Array(mtus.length).fill(0);
      return acc;
    }, {});

    mtus.forEach((mtu, index) => {
      const orders = mtu.orders;
      orders.forEach((order) => {
        const nodeId = order.ord_node.nd_id;

        //! this must be change  to get weighted average
        results[nodeId][index] = order.ord_clearing_welfare;
      });
    });

    return results;
  }

  async _getLastDaysMtu() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const from = new Date(yesterday);
    from.setHours(0, 0, 0, 0);

    const till = new Date();
    till.setHours(0, 0, 0, 0);

    const where: any = {};

    if (from) {
      where.mtu_from = MoreThanOrEqual(from);
    }

    if (till) {
      where.mtu_to = LessThanOrEqual(till);
    }

    const mtus = await this.mtuReposiory.find({
      where,
      relations: {
        tradingWindow: false,
        orders: {
          ord_node: true,
        },
        aggregatedCurvePoints: false,
      },
      order: {
        mtu_id: 'ASC',
      },
    });

    return mtus;
  }

  async _getLastDaysOrders() {
    const mtus = await this._getLastDaysMtu();

    //from each mtu get all orders in one array
    const orders = [];
    mtus.forEach((mtu) => {
      orders.push(...mtu.orders);
    });

    return orders;
  }

  async getTotalNumberDaily() {
    const orders = await this._getLastDaysOrders();

    const results = {
      number_of_orders: 0,
      total_cleared_quantity: 0,
      total_welfare: 0,
      average_price: 0,
    };

    orders.forEach((order) => {
      results.number_of_orders += 1;
      results.total_cleared_quantity += Number(order.ord_clearing_quantity);
      results.total_welfare += Number(order.ord_clearing_welfare);

      const totalQuantity = results.total_cleared_quantity;
      results.average_price = totalQuantity
        ? (results.average_price *
            (totalQuantity - Number(order.ord_clearing_quantity)) +
            Number(order.ord_clearing_price) *
              Number(order.ord_clearing_quantity)) /
          totalQuantity
        : Number(order.ord_clearing_price);
    });

    return results;
  }
}
