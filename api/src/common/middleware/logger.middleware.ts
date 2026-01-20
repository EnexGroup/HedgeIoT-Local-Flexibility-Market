import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { NextFunction, Request, Response } from 'express';
import { Repository } from 'typeorm';
import { Log } from '../../logger/log.entity';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  // Create this middleware in order to log each request is been made //
  // It is important to keep the logs. //
  logger: Logger;

  constructor(
    @InjectRepository(Log)
    private logRepository: Repository<Log>,
    private readonly jwtService: JwtService,
  ) {
    this.logger = new Logger('Request:');
  }

  //! later this will be kept in a table in the database in order to have the users log.//
  async use(req: Request, res: Response, next: NextFunction) {
    // If logging is not enabled, skip this middleware
    //todo:fix logging to work with the proccess.env
    if (!process.env.LOGGING) {
      next();
    }

    const userAgent = req.get('authorization')?.split(' ')[1];

    const results = (await this.jwtService.decode(userAgent)?.sub) ?? null;

    let log: Partial<Log> = {
      lg_method: req.method,
      lg_url: req.baseUrl,
      // lg_fk_user_id:results,
      lg_statusCode: res.statusCode,
    };

    // Console request //
    this.logger.log(`${req.method}:${req.baseUrl}`);

    // If Body console body
    if (Object.keys(req.body).length != 0) {
      log.lg_body = JSON.stringify(req.body);
      this.logger.log('Body:', req.body);
    }

    // If Query console query
    if (Object.keys(req.query).length != 0) {
      log.lg_query = JSON.stringify(req.query);
      this.logger.log('Query:', req.query);
    }

    this.createLog(log as Log);
    next();
  }

  createLog(log: Log): Promise<any> {
    //todo: fix this type
    return this.logRepository.save(log);
  }
}
