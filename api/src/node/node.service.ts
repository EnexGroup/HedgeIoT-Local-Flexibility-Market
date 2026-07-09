import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Node } from '../node/node.entity';
import { CreateNodeDto } from './node.dto';

@Injectable()
export class NodeService {
  logger: Logger;

  constructor(
    @InjectRepository(Node)
    private nodeRepo: Repository<Node>,
  ) {
    this.logger = new Logger(NodeService.name);
  }

  async list(): Promise<Node[]> {
    this.logger.log('list()');
    return await this.nodeRepo.find({
      relations: { nd_assets: true, nd_portfolios: true },
    });
  }

  async getById(nodeId: number): Promise<Node> {
    this.logger.log(`getById(nd_id:${nodeId})`);
    return await this.nodeRepo.findOne({
      where: { nd_id: nodeId },
      relations: { nd_assets: true },
    });
  }

  async create(node: CreateNodeDto): Promise<Node> {
    this.logger.log(`create(node: ${node})`);

    return await this.nodeRepo.save(await this.nodeRepo.create(node));
  }
}
