import { ConfigModule } from '@nestjs/config';
import { DataSourceOptions } from 'typeorm';

//! Must change this to autoimport everything *.entity.ts
import { AggregatedCurvePoint } from './aggregated-curves/aggregated_curve_point.entity';
import { Asset } from './asset/enities/asset.entity';
import { Portfolio } from './asset/enities/portfolio.entity';
import { Company } from './company/company.entity';
import { Log } from './logger/log.entity';
import { Node } from './node/node.entity';
import { Notification } from './notifications/notification.entity';
import { Order } from './orders/order.entity';
import { Roles } from './roles/roles.entity';
import { SettlementResults } from './setllement/settlement.results.entity';
import { MTUEntity } from './timeframes/entities/mtu.entity';
import { TradingWindow } from './timeframes/entities/trading-window.entity';
import { UserCredentials } from './users/entities/user-credentials.entity';
import { User } from './users/entities/user.entity';
//! Not sure if correct
//iof not use proccess env doesnt defined
ConfigModule.forRoot();

export const dbConfig: DataSourceOptions = {
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: +process.env.POSTGRES_PORT,
  password: process.env.POSTGRES_PASSWORD,
  username: process.env.POSTGRES_USER,
  ssl: process.env.POSTGRES_SSL === 'true',
  entities: [
    Company,
    Roles,
    User,
    Log,
    UserCredentials,
    Asset,
    Node,
    MTUEntity,
    TradingWindow,
    Order,
    AggregatedCurvePoint,
    Portfolio,
    Notification,
    SettlementResults,
  ],
  database: process.env.POSTGRES_DATABASE,
  synchronize: process.env.POSTGRES_SYNC === 'true' ? true : false,
  logging: false,
};
