// Logger module 
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Log } from "./log.entity";
import { LoggerController } from "./logger.controller";
import { LoggerService } from "./logger.service";

@Module({
  imports: [TypeOrmModule.forFeature([Log])],
  controllers: [LoggerController],
  providers: [LoggerService],
})
export class LoggerModule {} 
