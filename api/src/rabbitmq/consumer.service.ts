import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import amqp, { ChannelWrapper } from 'amqp-connection-manager';
import { Channel } from 'amqplib';
import { RabbitMQModule } from './rabbitmq.module';

@Injectable()
export class ConsumerService {
  
    
  
    private channelWrapper: ChannelWrapper;
    private readonly logger = new Logger("RabbitMQ Consumer");
    constructor(){
      const connection = amqp.connect(['amqp://localhost']);
      this.channelWrapper = connection.createChannel();
    }
  
  
    async consumeMessage(queue:string, callback: (message: any) => void) {
      try{ 
        this.logger.debug('...Consuming message')
        this.logger.debug(`Queue : ${queue}`)
      
        this.channelWrapper.addSetup((channel: Channel) => {
          channel.consume(queue, (msg) => {
            if (msg) {
              this.logger.debug(`Message received : ${msg.content.toString()}`)
              callback(JSON.parse(msg.content.toString()))
              channel.ack(msg)
            }
          });
        });
      } catch (error) {
        this.logger.warn('Error in consuming message', error)
      }
    }
}
