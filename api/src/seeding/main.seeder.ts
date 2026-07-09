import { Logger } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { Seeder, SeederFactoryManager } from 'typeorm-extension';

// Import the necessary entities//
import { AggregatedCurvePoint } from '../aggregated-curves/aggregated_curve_point.entity';
import { Asset, AssetStatus, AssetType } from '../asset/enities/asset.entity';
import { Portfolio } from '../asset/enities/portfolio.entity';
import { Company, CompanyStatusEnum } from '../company/company.entity';
import { Node } from '../node/node.entity';
import {
  Order,
  OrderDirectionEnum,
  OrderProductType,
  OrderStatus,
} from '../orders/order.entity';
import { Roles, RolesEnum } from '../roles/roles.entity';
import { MTUEntity } from '../timeframes/entities/mtu.entity';
import { TradingWindow } from '../timeframes/entities/trading-window.entity';
import { UserCredentials } from '../users/entities/user-credentials.entity';
import { User } from '../users/entities/user.entity';

export class MainSeeder implements Seeder {
  track?: boolean;
  logger: Logger;
  async run(
    dataSource: DataSource,
    factoryManager: SeederFactoryManager,
  ): Promise<any> {
    // Define the logger instance
    this.logger = new Logger(MainSeeder.name);
    this.logger.log('\n\n----- Seeding Start -----');

    this.logger.log('\n\n1.Creating roles...');
    await this.createRoles(dataSource);

    this.logger.log('\n\n2.Creating users and companies...');
    await this.createUsersAndCompanies(dataSource);

    this.logger.log('\n\n3.Creating assets nodes...');
    await this.createAssetsNodes(dataSource);

    this.logger.log('\n\n4.Creating MTUs and Trading Windows...');
    await this.createMTUsAndTradingWindows(dataSource);

    // this.logger.log('\n\n5.Creating orders...');
    // await this.createOrders(dataSource);

    // this.logger.log('\n\n6.Creating aggregated curves...');
    // await this.createAggregatedCurves(dataSource);

    this.logger.log('----- Seeding End -----\n\n');
  }

  async createRoles(dataSource: DataSource) {
    try {
      this.logger.log('Creating roles...');

      const rolesRepository = dataSource.getRepository(Roles);

      this.logger.log('1. Itterate through roles');
      let promises = [];
      for (const role of Object.values(RolesEnum)) {
        this.logger.log(`2. Creating role: ${role}`);
        promises.push(
          rolesRepository.save({
            rl_name: role,

            rl_description: role, //! better to add a description different that displays on the platform
          }),
        );
      }

      await Promise.all(promises);
      this.logger.log('DONE: Roles created successfully');
    } catch (error) {
      this.logger.error('Error creating roles');
      this.logger.error(error);
    }
  }

  async createUsersAndCompanies(dataSource: DataSource) {
    try {
      this.logger.log('Creating users and companies...');

      const companyRepository = dataSource.getRepository(Company);
      const userRepository = dataSource.getRepository(User);
      const userCredentialsRepository =
        dataSource.getRepository(UserCredentials);

      const rolesRepository = dataSource.getRepository(Roles);

      const roles = await rolesRepository.find();

      for (const role of roles) {
        this.logger.log('Roles role: ' + role.rl_name);

        // create on company with this role.
        const company = await companyRepository.save(
          companyRepository.create({
            cmp_name: `${role.rl_name} Company`,
            cmp_role: role,
            cmp_vat: `${role.rl_name} 1235543`,
            cmp_status: CompanyStatusEnum.ACTIVE,
          }),
        );

        const hashedPass = await this.hashData('Test1234!');

        const user = await userRepository.save(
          userRepository.create({
            usr_name: role.rl_name,
            usr_email: `${role.rl_name.toLowerCase()}@company.com`,
            usr_company: company,
            usr_active: true,
          }),
        );

        const userCredentials = userCredentialsRepository.create({
          ucrd_password: hashedPass,
          ucrd_fk_usr_id: user,
        });

        await userCredentialsRepository.save(userCredentials);
      }
    } catch (error) {
      this.logger.error('Error creating users and companies');
      this.logger.error(error);
    }
  }

  async createAssetsNodes(dataSource: DataSource) {
    try {
      // create the assets nodes
      const companyRepository = dataSource.getRepository(Company);
      const assetRepository = dataSource.getRepository(Asset);
      const nodesRepository = dataSource.getRepository(Node);
      const portfolioRepository = dataSource.getRepository(Portfolio);
      // first create 4 nodes //
      const nodes = await nodesRepository.save([
        nodesRepository.create({
          nd_name: 'Node 1',
          nd_unique_identifier: 'nd_1',
        }),
        nodesRepository.create({
          nd_name: 'Node 2',
          nd_unique_identifier: 'nd_2',
        }),
        nodesRepository.create({
          nd_name: 'Node 3',
          nd_unique_identifier: 'nd_3',
        }),
        nodesRepository.create({
          nd_name: 'Node 4',
          nd_unique_identifier: 'nd_4',
        }),
      ]);

      // for each node create 3 assets //
      for (const node of nodes) {
        const company = await companyRepository.findOne({
          where: { cmp_role: { rl_name: RolesEnum.FSP } },
        });

        const portfolios = await portfolioRepository.save([
          portfolioRepository.create({
            prtf_name: `Portfolio A - ${node.nd_name}`,
            prtf_node: node,
            prtf_company: company,
          }),
          portfolioRepository.create({
            prtf_name: `Portfolio B - ${node.nd_name}`,
            prtf_node: node,
            prtf_company: company,
          }),
        ]);

        const assetsRejectNPending = await assetRepository.save([
          assetRepository.create({
            ast_name: `Asset 1  - ${node.nd_name}`, //todo: add
            ast_metering_point_id: `mp_${node.nd_unique_identifier}_1`,
            ast_node: node,
            ast_company: company,
            ast_type: AssetType.GENERATION,
            ast_status: AssetStatus.REJECTED,
            ast_activation_test: true,
            ast_submetered: false,
            ast_capacity: 1000,
            ast_test: true,
            ast_telemetered: true,
          }),
          assetRepository.create({
            ast_name: `Asset 2  - ${node.nd_name}`, //todo: add
            ast_metering_point_id: `mp_${node.nd_unique_identifier}_2`,
            ast_node: node,
            ast_company: company,
            ast_type: AssetType.CONSUMPTION,
            ast_status: AssetStatus.PENDING,
            ast_capacity: 1000,
          }),
          assetRepository.create({
            ast_name: `Asset 3  - ${node.nd_name}`, //todo: add
            ast_metering_point_id: `mp_${node.nd_unique_identifier}_3`,
            ast_node: node,
            ast_company: company,
            ast_type: AssetType.BOTH,
            ast_status: AssetStatus.ACCEPTED,
            ast_activation_test: true,
            ast_submetered: true,
            ast_capacity: 1000,
            ast_test: true,
            ast_telemetered: true,
          }),
          assetRepository.create({
            ast_name: `Asset 4 - ${node.nd_name}`, //todo: add
            ast_metering_point_id: `mp_${node.nd_unique_identifier}_4`,
            ast_node: node,
            ast_company: company,
            ast_type: AssetType.BOTH,
            ast_status: AssetStatus.ACCEPTED,
            ast_activation_test: true,
            ast_submetered: true,
            ast_capacity: 1000,
            ast_test: true,
            ast_telemetered: true,
          }),
        ]);

        for (const portfolio of portfolios) {
          const assets = await assetRepository.save([
            assetRepository.create({
              ast_name: `Asset 3 - ${portfolio.prtf_id} - ${node.nd_name}`, //todo: add
              ast_metering_point_id: `mp_${node.nd_unique_identifier}_3`,
              ast_node: node,
              ast_company: company,
              ast_type: AssetType.BOTH,
              ast_status: AssetStatus.ACCEPTED,
              ast_activation_test: true,
              ast_submetered: true,
              ast_capacity: 1000,
              ast_test: true,
              ast_telemetered: true,
              ast_portfolio: portfolio,
            }),
            assetRepository.create({
              ast_name: `Asset 4 - ${portfolio.prtf_id} - ${node.nd_name}`, //todo: add
              ast_metering_point_id: `mp_${node.nd_unique_identifier}_4`,
              ast_node: node,
              ast_company: company,
              ast_type: AssetType.BOTH,
              ast_status: AssetStatus.ACCEPTED,
              ast_activation_test: true,
              ast_submetered: true,
              ast_capacity: 1000,
              ast_test: true,
              ast_telemetered: true,
              ast_portfolio: portfolio,
            }),
            assetRepository.create({
              ast_name: `Asset 5 - ${portfolio.prtf_id} - ${node.nd_name}`, //todo: add
              ast_metering_point_id: `mp_${node.nd_unique_identifier}_5`,
              ast_node: node,
              ast_company: company,
              ast_type: AssetType.BOTH,
              ast_status: AssetStatus.ACCEPTED,
              ast_activation_test: true,
              ast_submetered: true,
              ast_capacity: 1000,
              ast_test: true,
              ast_telemetered: true,
              ast_portfolio: portfolio,
            }),
          ]);
        }
      }
    } catch (error) {
      this.logger.error('Error creating assets nodes');
      this.logger.error(error);
    }
  }

  async createMTUsAndTradingWindows(dataSource: DataSource) {
    this.logger.log('Creating MTUs and Trading Windows...');

    const mtuRepository = dataSource.getRepository(MTUEntity);
    const tradingWindowRepository = dataSource.getRepository(TradingWindow);

    // iteratte thorugh dates (as string 24-12-2024) one month ago till one month ahead and print them
    const dates = [];

    const daysBefore = 1;
    const daysAfter = 3;

    for (let i = -daysBefore; i < daysAfter; i++) {
      try {
        const date = new Date();
        date.setDate(date.getDate() + i);
        const [year, month, day] = date
          .toISOString()
          .split('T')[0]
          .split('-')
          .map(Number);

        this.logger.log(
          `   Creating MTUs & TDs for Date: ${day}-${month}-${year}`,
        );

        let selectedDay = new Date(year, month - 1, day);
        selectedDay.setHours(0, 0, 0, 0);
        this.logger.log(`selected Date W: ${selectedDay}`);

        for (let i = 0; i < 96; i++) {
          // Create mtu_from by adding i*15 minutes to the selectedDay
          const mtu_from = new Date(selectedDay);

          mtu_from.setMinutes(i * 15);
          mtu_from.setSeconds(0, 0);

          // mtu_to is 15 minutes after mtu_from
          const mtu_to = new Date(mtu_from);
          mtu_to.setMinutes(mtu_from.getMinutes() + 15);

          const mtu = await mtuRepository.save(
            mtuRepository.create({
              mtu_from: mtu_from.toISOString(),
              mtu_to: mtu_to.toISOString(),
            }),
          );

          // Set twd_from to 15:00:00 of the previous day relative to the selected day
          const previousDay = new Date(selectedDay);
          previousDay.setDate(previousDay.getDate() - 1);
          previousDay.setHours(15, 0, 0, 0);

          // Calculate twd_to as one hour before mtu_from
          const twd_to = new Date(mtu.mtu_from);
          twd_to.setHours(twd_to.getHours() - 1);

          //! Control logs //

          const tradingWindow = tradingWindowRepository.create({
            twd_from: previousDay.toISOString(),
            twd_to: twd_to.toISOString(),
            twd_fk_mtu_id: mtu,
          });

          await tradingWindowRepository.save(tradingWindow);
        }

        this.logger.log(`     MTUs for Date: ${day}-${month}-${year} DONE!`);
      } catch (error) {
        this.logger.error('Error creating MTUs and Trading Windows');
        this.logger.error(error);
      }
    }

    this.logger.log('DONE: MTUs and Trading Windows created successfully');
  }

  async createOrders(dataSource: DataSource) {
    try {
      const mtuRepository = dataSource.getRepository(MTUEntity);
      const companyRepository = dataSource.getRepository(Company);
      const portfolioRepository = dataSource.getRepository(Portfolio);
      const orderRepository = dataSource.getRepository(Order);

      //1. find all mtus
      const mtus = await mtuRepository.find();

      //! It is important here to put ordes only to MTU with OPEN window
      //2. Find all companies

      const companies = await companyRepository.find({
        where: { cmp_role: { rl_name: RolesEnum.FSP } },
        relations: { cmp_role: true },
      });

      //3. Iterate though all mtus
      for (const mtu of mtus) {
        //4. Iterate though all companies
        for (const company of companies) {
          //5. Find all portfolios

          const portfolios = await portfolioRepository.find({
            where: { prtf_company: { cmp_id: company.cmp_id } },
            relations: {
              prtf_node: true,
              prtf_assets: true,
              prtf_company: true,
            },
          });

          //6. Iterate through portfolios that have assets
          const portfoliosWithAssets = portfolios.filter(
            (p) => p.prtf_assets.length > 0,
          );

          // get randomly half of the portfolios
          const shuffledPortfoliosWithAssets = portfoliosWithAssets.sort(
            () => 0.5 - Math.random(),
          );

          const seventyFivePercentPortfoliosWithAssets =
            shuffledPortfoliosWithAssets.slice(
              0,
              Math.floor(shuffledPortfoliosWithAssets.length * 0.75),
            );

          // iterate through halfAssets
          for (const portfolio of seventyFivePercentPortfoliosWithAssets) {
            //choose randomly between OrderDirectionEnum.BUY and OrderDirectionEnum.SELL

            const direction =
              Math.random() < 0.5
                ? OrderDirectionEnum.BUY
                : OrderDirectionEnum.SELL;

            //! Fix this part
            let price_quantity_pairs = Array.from(
              { length: Math.floor(Math.random() * 7) + 1 },
              () => ({
                price: Math.floor(Math.random() * 1001) - 500,
                quantity: Math.floor(Math.random() * 5001) / 2500,
              }),
            );

            if (direction === OrderDirectionEnum.SELL) {
              price_quantity_pairs.sort((a, b) => a.price - b.price);
            } else {
              price_quantity_pairs.sort((a, b) => b.price - a.price);
            }

            //7. Create a random order
            const order = {
              ord_mtu: mtu,
              ord_company: company,
              ord_portfolio:
                company.cmp_role?.rl_name === RolesEnum.FSP ? portfolio : null,
              ord_node: portfolio.prtf_node,
              ord_name: `Order ${mtu.mtu_id}-${company.cmp_id}-${portfolio.prtf_id}`,
              ord_direction: direction,
              ord_status: OrderStatus.ACTIVE,
              ord_price_quantity_pairs: price_quantity_pairs,
              ord_product_type: OrderProductType.ACTIVE,
            };

            //8. Save the order
            await orderRepository.save(order);
          }
        }
      }
    } catch (error) {
      this.logger.error('Error creating orders');
      this.logger.error(error);
    }
  }

  async createAggregatedCurves(dataSource: DataSource) {
    //! Create aggredated curves for all the closed MTUs
    const mtuRepository = dataSource.getRepository(MTUEntity);

    //1. find all mtus
    const mtus = await mtuRepository.find({
      relations: { tradingWindow: true },
    });

    // keep those mtus that tradingWindow.twd_to < now
    const closedMTUs = mtus.filter(
      (mtu) => new Date(mtu.tradingWindow.twd_to) < new Date(),
    );

    //2. Iterate through all closed mtus
    for (const mtu of closedMTUs) {
      await this._createAggegatedCurveForMTU(dataSource, mtu);

      //! Donot forget to set mtu_on_closure_procedure to true
      mtu.mtu_on_closure_procedure = true;
      await mtuRepository.save(mtu);
    }
  }

  async _createAggegatedCurveForMTU(dataSource: DataSource, mtu: MTUEntity) {
    const nodeRepository = dataSource.getRepository(Node);
    const orderRepository = dataSource.getRepository(Order);

    // 3. Get All nodes
    const nodes = await nodeRepository.find();

    // 4. Itterate through all nodes
    for (const node of nodes) {
      // 5. Create aggregated curve point for each node

      const orders = await orderRepository.find({
        where: {
          ord_node: { nd_id: node.nd_id },
          ord_mtu: { mtu_id: mtu.mtu_id },
        },
      });

      // Buy orders first
      const buyOrders = orders.filter(
        (order) => order.ord_direction === OrderDirectionEnum.BUY,
      );

      await this._createCurve(dataSource, buyOrders, mtu, node);

      // Sell orders next
      const sellOrders = orders.filter(
        (order) => order.ord_direction === OrderDirectionEnum.SELL,
      );

      await this._createCurve(dataSource, sellOrders, mtu, node);
    }
  }

  async _createCurve(
    dataSource: DataSource,
    orders: Order[],
    mtu: MTUEntity,
    node: Node,
  ) {
    this.logger.log(
      `     ...Create Curve for mtu(${mtu.mtu_id}) node(${node.nd_name}) direction(${orders[0]?.ord_direction})`,
    );

    const aggregatedCurveRepository =
      dataSource.getRepository(AggregatedCurvePoint);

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

    await aggregatedCurveRepository.save(aggregatedCurvePoints);
  }

  async hashData(data: string) {
    // Define the salt to be 10
    return bcrypt.hash(data, 10);
  }
}
