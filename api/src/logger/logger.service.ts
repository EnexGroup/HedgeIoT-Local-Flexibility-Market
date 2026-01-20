import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Log } from './log.entity';

@Injectable()
export class LoggerService {
  logger: Logger;

  constructor(
    @InjectRepository(Log)
    private logRepo: Repository<Log>,
  ) {
    this.logger = new Logger(LoggerService.name);
  }

  createLog(log: Partial<Log>): Promise<any> {
    //todo: change types
    // return this.logRepo.save(log); //todo: fix his
    return;
  }

  getLogs(userId?: string): Promise<Log[]> {
    // if (!userId){
    //   return this.logRepo.find({
    //     relations: ['lg_fk_user_id']
    //   });
    // }
    // return this.logRepo.find({
    //   where:{lg_fk_user_id:{id:+userId}},
    //   relations: ['lg_fk_user_id']
    // });
    return; //todo: fix this
  }
}
