import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import amqp, { ChannelWrapper } from 'amqp-connection-manager';
import { Channel } from 'amqplib';

@Injectable()
export class ProducerService {

  logger:Logger

  private channelWrapper: ChannelWrapper;
  constructor( exchange:string, exchangeType:string, queues: {queue:string, routingKey:string}[], ) {
    const connection = amqp.connect(['amqp://hedgeiot-rabbitmq']);
    this.channelWrapper = connection.createChannel({
      setup: (channel: Channel) => {

        this.logger = new Logger("RabbitMQ Producer")
        // The generic idea is that each producet 
        // can have on exchange and multiple queues
        //Assert this producer's exchange
        channel.assertExchange(exchange, exchangeType, { durable: true });
        for (let i = 0; i < queues.length; i++) {
          //Assert all queues and bind them to the exchange
          channel.assertQueue(queues[i].queue, { durable: true });
          channel.bindQueue(queues[i].queue, exchange, queues[i].routingKey);
        }
        return
      },
    });
  }


  async publishMessage(exchange:string, routingKey:string, message: any) {
    try{ 
      this.logger.debug('...Publishing message')
      this.logger.debug(`Exchange : ${exchange} Routing Key : ${routingKey} Message : ${JSON.stringify(message)}`)
      await this.channelWrapper.publish(exchange, routingKey, Buffer.from(JSON.stringify(message)))
      this.logger.debug('Message published successfully')
    } catch (error) {
      this.logger.warn('Error in publishing message', error)
    }
  } 
}
