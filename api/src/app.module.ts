import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';

import { LoggerMiddleware } from './common/middleware/logger.middleware';

import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt'; //! Use it to decode the token and get the user id
import { DataSource } from 'typeorm';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { CompanyModule } from './company/company.module';
import { LoggerModule } from './logger/logger.module';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';
import { RolesModule } from './roles/roles.module';
import { UsersModule } from './users/users.module';

//! Must change this to autoimport everything *.entity.ts
import { AggregatedCurvesModule } from './aggregated-curves/aggregated_curves.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AssetModule } from './asset/asset.module';
import { dbConfig } from './database';
import { Log } from './logger/log.entity';
import { LpSolverModule } from './lp-solver/lp-solver.module';
import { NodeModule } from './node/node.module';
import { NotificationModule } from './notifications/notfication.module';
import { OrdersModule } from './orders/order.module';
import { SettlementModule } from './setllement/settlement.module';
import { TimeframeModule } from './timeframes/timeframe.module';
//! Not sure if correct
//iof not use proccess env doesnt defined
ConfigModule.forRoot();

const dbModule = TypeOrmModule.forRoot(dbConfig);

@Module({
  imports: [
    ConfigModule.forRoot(),
    ScheduleModule.forRoot(),

    TypeOrmModule.forFeature([Log]), //! Log entity to write to the database
    dbModule, // Enable to connect to a database/
    CompanyModule,
    UsersModule,
    AuthModule,
    RolesModule,
    RabbitMQModule,
    LoggerModule,
    AssetModule,
    NodeModule,
    TimeframeModule,
    OrdersModule,
    AggregatedCurvesModule,
    LpSolverModule,
    AnalyticsModule,
    NotificationModule,
    SettlementModule,
  ],
  controllers: [AppController],
  providers: [AppService, JwtService],
})
export class AppModule implements NestModule {
  constructor(private dataSource: DataSource) {}

  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*'); //! check if this means all routes //
  }
}
