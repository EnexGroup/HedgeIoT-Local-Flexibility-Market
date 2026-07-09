import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Portfolio } from '../asset/enities/portfolio.entity';
import { NodeController } from './node.controller';
import { Node } from './node.entity';
import { NodeService } from './node.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Node]),
    TypeOrmModule.forFeature([Portfolio]),
  ],
  controllers: [NodeController],
  providers: [NodeService],
})
export class NodeModule {}
