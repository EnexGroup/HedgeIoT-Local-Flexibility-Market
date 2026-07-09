import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Node } from '../node/node.entity';
import { Order, OrderDirectionEnum } from '../orders/order.entity';
import { MTUEntity } from '../timeframes/entities/mtu.entity';
import { AggregatedCurvePoint } from './aggregated_curve_point.entity'; // Adjust the path as necessary

@Injectable()
export class AggregatedCurvesService {
  logger: Logger;

  constructor(
    @InjectRepository(AggregatedCurvePoint)
    private aggregatedCurveRepository: Repository<AggregatedCurvePoint>,
    @InjectRepository(MTUEntity)
    private mtuRepository: Repository<MTUEntity>,
    @InjectRepository(Node)
    private nodeRepository: Repository<Node>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {
    this.logger = new Logger(AggregatedCurvesService.name);
  }

  async getAggregatedCurvesByMtu(mtu_id: number): Promise<any> {
    //todo: fix type because it is not returning AggregatedCurvePoint[] //
    this.logger.log(`Getting aggregated curves ${mtu_id}`);

    // Find all aggregated points for this mtu //
    const aggregatedCurvesPoints = await this.aggregatedCurveRepository.find({
      where: { agcp_mtu: { mtu_id } },
      relations: {
        agcp_order: {
          ord_node: true,
          ord_portfolio: true,
          ord_company: true,
        },
        agcp_node: true,
      },
    });

    // must create a pivot on the data to return it in the format that the front end expects
    // 1. Group by node
    const pivotData: {
      [key: string]: {
        node: Node;
        buy: AggregatedCurvePoint[];
        sell: AggregatedCurvePoint[];
      };
    } = aggregatedCurvesPoints.reduce((acc, point) => {
      const node = point.agcp_node;
      if (!acc[node.nd_id]) {
        acc[node.nd_id] = {
          node,
          buy: [],
          sell: [],
        };
      }
      if (point.agcp_direction === OrderDirectionEnum.BUY) {
        acc[node.nd_id].buy.push(point);
      } else if (point.agcp_direction === OrderDirectionEnum.SELL) {
        acc[node.nd_id].sell.push(point);
      }
      return acc;
    }, {});

    // 2. Sort points by agcp_id
    Object.keys(pivotData).forEach((nodeId) => {
      pivotData[nodeId].buy.sort((a, b) => a.agcp_id - b.agcp_id);
      pivotData[nodeId].sell.sort((a, b) => a.agcp_id - b.agcp_id);
    });

    // 3. Format the data as needed by the front end
    const formattedData = Object.values(pivotData).map((data) => ({
      node: data.node,
      buy: data.buy,
      sell: data.sell,
    }));

    return formattedData;
  }

  async createAggregatetedCurveForMtus(mtu_id: number): Promise<any> {
    this.logger.log(`Creating aggregated curve for mtu ${mtu_id}`);

    // 1. Find the MTU
    const mtu = await this.mtuRepository.findOne({
      where: { mtu_id },
      relations: { tradingWindow: true },
    });

    if (!mtu) {
      throw new HttpException(`MTU ${mtu_id} not found`, HttpStatus.NOT_FOUND);
    }

    //2. Check if trading window is closed - twd_to < now
    const tradingWindow = mtu.tradingWindow;

    // - Trading window hasn't open yet - //
    if (new Date(tradingWindow.twd_from) > new Date()) {
      throw new HttpException(
        `Trading window ${mtu_id} has not even open yet`,
        HttpStatus.BAD_REQUEST,
      );
    }

    // - Trading window hasn't closed - //
    if (new Date(tradingWindow.twd_to) > new Date()) {
      throw new HttpException(
        `Trading window  ${mtu_id} has not close yet`,
        HttpStatus.BAD_REQUEST,
      );
    }

    //? At this point  we have validated the mtu //

    // 3. Get All nodes
    const nodes = await this.nodeRepository.find();

    // 4. Itterate through all nodes
    for (const node of nodes) {
      // 5. Create aggregated curve point for each node

      const orders = await this.orderRepository.find({
        where: {
          ord_node: { nd_id: node.nd_id },
          ord_mtu: { mtu_id: mtu.mtu_id },
        },
      });

      // separate order based on Direction to BuyOrders and SellOrders //
      const buyOrders = orders.filter(
        (order) => order.ord_direction === OrderDirectionEnum.BUY,
      );
      const sellOrders = orders.filter(
        (order) => order.ord_direction === OrderDirectionEnum.SELL,
      );

      //6 create Curve for buy orders
      await this._createCurve(buyOrders, mtu, node);

      //7. create Curve for sell orders
      await this._createCurve(sellOrders, mtu, node);
    }
  }

  async _createCurve(orders: Order[], mtu: MTUEntity, node: Node) {
    // Based on orders - create aggregated curve point -
    // agcp_price: order.ord_price_quantity_pairs[0].price  in ascending orders
    // agcp_differential_quantity: order.ord_price_quantity_pairs[0].quantity
    const priceQuantityPairs = orders.flatMap((order) =>
      order.ord_price_quantity_pairs.map((pq) => ({
        agcp_price: pq.price,
        agcp_differential_quantity: pq.quantity,
        agcp_order: order,
        agcp_direction: order.ord_direction,
      })),
    );

    if (orders[0]?.ord_direction === OrderDirectionEnum.BUY) {
      priceQuantityPairs.sort((a, b) => b.agcp_price - a.agcp_price);
    } else {
      priceQuantityPairs.sort((a, b) => a.agcp_price - b.agcp_price);
    }

    let cumulativeQuantity = 0;
    const aggregatedCurvePoints = priceQuantityPairs.map((pq) => {
      cumulativeQuantity += pq.agcp_differential_quantity;
      return {
        agcp_price: pq.agcp_price,
        agcp_differential_quantity: pq.agcp_differential_quantity,
        agcp_quantity: cumulativeQuantity,
        agcp_order: pq.agcp_order,
        agcp_mtu: mtu,
        agcp_node: node,
        agcp_direction: pq.agcp_order.ord_direction,
      };
    });

    await this.aggregatedCurveRepository.save(aggregatedCurvePoints);
  }
}
