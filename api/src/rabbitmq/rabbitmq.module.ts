import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'rabbit-mq-module',
        transport: Transport.RMQ,
        options: {
          urls: [
            'amqp://localhost:5672'
          ],
        },
      },
    ]),
  ],
  controllers: [],
  providers: [],
  exports: [],
})
export class RabbitMQModule {}


