# RabbitMQ Module

## Overview

The RabbitMQ module provides asynchronous message queuing and event-driven architecture capabilities for the energy trading platform. It enables decoupled communication between different services, supports reliable message delivery, and implements publish-subscribe patterns for scalable system integration.

## Key Features

- **Asynchronous Message Processing**: Non-blocking communication between services
- **Exchange and Queue Management**: Flexible routing with topic-based message distribution
- **Producer-Consumer Pattern**: Reliable message publishing and consumption
- **Error Handling and Resilience**: Connection management and retry mechanisms
- **Event-Driven Architecture**: Support for microservices communication patterns
- **Multi-Queue Support**: Single producer can manage multiple queues with different routing keys

## Architecture

### Module Configuration

**RabbitMQ Module (`rabbitmq.module.ts`)**

```typescript
@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'rabbit-mq-module',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://localhost:5672'],
        },
      },
    ]),
  ],
})
export class RabbitMQModule {}
```

**Connection Configuration:**

- Default local connection: `amqp://localhost:5672`
- Production connection: `amqp://hedgeiot-rabbitmq` (Docker service)
- Connection manager: `amqp-connection-manager` for automatic reconnection
- Channel wrapper: Provides resilient channel management

### Service Architecture

#### Producer Service (`producer.service.ts`)

**Constructor Configuration:**

```typescript
constructor(
  exchange: string,
  exchangeType: string,
  queues: { queue: string, routingKey: string }[]
)
```

**Exchange and Queue Setup:**

- Asserts exchange with specified type (topic, direct, fanout)
- Creates and binds multiple queues to the exchange
- Configures durable exchanges and queues for persistence
- Automatic queue binding with routing keys

#### Consumer Service (`consumer.service.ts`)

**Message Consumption:**

- Connects to localhost RabbitMQ instance
- Provides callback-based message processing
- Automatic message acknowledgment
- Error handling and logging

## Core Components

### Producer Service

#### `publishMessage(exchange: string, routingKey: string, message: any): Promise<void>`

**Description**: Publishes messages to specified exchange with routing key
**Parameters**:

- `exchange`: Target exchange name
- `routingKey`: Message routing key for queue binding
- `message`: Message payload (automatically JSON serialized)

**Example Usage**:

```typescript
const producer = new ProducerService('trading_events', 'topic', [
  { queue: 'order_processing', routingKey: 'orders.*' },
  { queue: 'market_clearing', routingKey: 'market.clearing' },
  { queue: 'notifications', routingKey: 'notify.*' },
]);

await producer.publishMessage('trading_events', 'orders.new', {
  orderId: 'ORD_001',
  userId: 123,
  quantity: 100,
  price: 50.25,
  timestamp: new Date().toISOString(),
});
```

### Consumer Service

#### `consumeMessage(queue: string, callback: (message: any) => void): Promise<void>`

**Description**: Consumes messages from specified queue with callback processing
**Parameters**:

- `queue`: Source queue name to consume from
- `callback`: Function to process received messages

**Example Usage**:

```typescript
const consumer = new ConsumerService();

await consumer.consumeMessage('order_processing', (message) => {
  console.log('Received order:', message);
  // Process order logic here
  orderService.processNewOrder(message);
});

await consumer.consumeMessage('notifications', (message) => {
  console.log('Received notification:', message);
  // Send notification logic here
  notificationService.sendNotification(message);
});
```

## Message Patterns

### Trading Event Publishing

**Order Lifecycle Events:**

```typescript
// New order submitted
await producer.publishMessage('trading_events', 'orders.new', orderData);

// Order matched
await producer.publishMessage('trading_events', 'orders.matched', matchData);

// Order cancelled
await producer.publishMessage('trading_events', 'orders.cancelled', cancelData);
```

**Market Events:**

```typescript
// Market clearing completed
await producer.publishMessage('trading_events', 'market.clearing.complete', {
  timeframe: 'MTU_001',
  clearingPrice: 45.5,
  volume: 1000,
  timestamp: new Date().toISOString(),
});

// Market data update
await producer.publishMessage('trading_events', 'market.data.update', {
  asset: 'SOLAR_001',
  price: 48.75,
  volume: 250,
  timestamp: new Date().toISOString(),
});
```

**System Notifications:**

```typescript
// System maintenance alert
await producer.publishMessage('trading_events', 'notify.system', {
  type: 'MAINTENANCE',
  message: 'Scheduled maintenance starting in 30 minutes',
  targetUsers: 'all',
  priority: 'high',
});

// User-specific notification
await producer.publishMessage('trading_events', 'notify.user', {
  userId: 123,
  type: 'ORDER_CONFIRMATION',
  message: 'Your order has been successfully placed',
  orderId: 'ORD_001',
});
```

### Queue Configuration Patterns

**Topic Exchange Configuration:**

```typescript
const tradingProducer = new ProducerService('trading_events', 'topic', [
  { queue: 'order_processing', routingKey: 'orders.*' },
  { queue: 'market_analysis', routingKey: 'market.*' },
  { queue: 'user_notifications', routingKey: 'notify.user' },
  { queue: 'system_alerts', routingKey: 'notify.system' },
  { queue: 'audit_log', routingKey: '*' }, // Catch all
]);
```

**Direct Exchange Configuration:**

```typescript
const alertProducer = new ProducerService('alerts', 'direct', [
  { queue: 'critical_alerts', routingKey: 'critical' },
  { queue: 'warning_alerts', routingKey: 'warning' },
  { queue: 'info_alerts', routingKey: 'info' },
]);
```

## Integration Points

### Orders Module Integration

- Publish order creation, modification, and cancellation events
- Consume order processing results and status updates
- Support for order matching notifications

### Market Clearing Integration

- Publish market clearing completion events
- Consume aggregated curve data for processing
- Settlement calculation event distribution

### Notifications Module Integration

- Publish notification requests with routing to appropriate queues
- Consume notification delivery confirmations
- Support for bulk notification scenarios

### Analytics Module Integration

- Publish trading metrics and performance data
- Consume market analysis results
- Real-time dashboard data distribution

### Settlement Module Integration

- Publish settlement calculation completion events
- Consume payment processing confirmations
- Financial audit trail event distribution

## Error Handling and Resilience

### Connection Management

- Automatic reconnection on connection loss
- Connection pooling for high-throughput scenarios
- Health checks and monitoring

### Message Reliability

- Durable exchanges and queues for persistence
- Message acknowledgment for guaranteed processing
- Dead letter queues for failed message handling

### Error Scenarios

```typescript
// Producer error handling
async publishMessage(exchange, routingKey, message) {
  try {
    await this.channelWrapper.publish(exchange, routingKey, Buffer.from(JSON.stringify(message)));
    this.logger.debug('Message published successfully');
  } catch (error) {
    this.logger.warn('Error in publishing message', error);
    // Could implement retry logic or dead letter handling
  }
}

// Consumer error handling
async consumeMessage(queue, callback) {
  try {
    this.channelWrapper.addSetup((channel) => {
      channel.consume(queue, (msg) => {
        if (msg) {
          try {
            callback(JSON.parse(msg.content.toString()));
            channel.ack(msg); // Acknowledge successful processing
          } catch (processingError) {
            this.logger.error('Error processing message', processingError);
            channel.nack(msg, false, false); // Reject message
          }
        }
      });
    });
  } catch (error) {
    this.logger.warn('Error in consuming message', error);
  }
}
```

## Performance Considerations

### Message Throughput

- Batch message publishing for high-volume scenarios
- Connection pooling for concurrent operations
- Prefetch settings for consumer optimization

### Resource Management

- Channel reuse and pooling
- Memory management for large message payloads
- Queue depth monitoring and alerting

### Scalability Patterns

- Horizontal scaling with multiple consumers
- Load balancing across queue instances
- Partitioning strategies for large-scale deployment

## Security Considerations

### Authentication and Authorization

- AMQP authentication for secure connections
- Virtual host isolation for multi-tenancy
- SSL/TLS encryption for production deployments

### Message Security

- Message payload encryption for sensitive data
- Digital signatures for message integrity
- Access control for queue operations

## Monitoring and Observability

### Logging Strategy

- Structured logging for message flow tracking
- Performance metrics for throughput analysis
- Error rate monitoring and alerting

### Health Checks

- Connection status monitoring
- Queue depth and consumer lag tracking
- Message processing time analysis

### Metrics Collection

```typescript
// Example metrics collection
class ProducerMetrics {
  private messageCount = 0;
  private errorCount = 0;

  async publishMessage(exchange, routingKey, message) {
    const startTime = Date.now();
    try {
      await this.channelWrapper.publish(
        exchange,
        routingKey,
        Buffer.from(JSON.stringify(message)),
      );
      this.messageCount++;
      const duration = Date.now() - startTime;
      this.logger.debug(`Message published in ${duration}ms`);
    } catch (error) {
      this.errorCount++;
      this.logger.error('Publishing failed', error);
    }
  }
}
```

## Development and Deployment

### Local Development Setup

```bash
# Start RabbitMQ using Docker
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management

# Access management interface
# http://localhost:15672 (guest/guest)
```

### Production Configuration

```typescript
// Production connection with cluster support
const connection = amqp.connect([
  'amqp://user:pass@rabbit1.company.com:5672',
  'amqp://user:pass@rabbit2.company.com:5672',
  'amqp://user:pass@rabbit3.company.com:5672',
]);
```

### Environment Configuration

```typescript
// Environment-based connection
const connectionUrl = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
const connection = amqp.connect([connectionUrl]);
```

## Future Enhancements

### Planned Features

- Message schema validation and versioning
- Advanced routing patterns with headers exchange
- Message priority queuing
- Delayed message delivery scheduling
- Batch processing optimization
- Circuit breaker pattern implementation

### Integration Roadmap

- Distributed tracing for message flow analysis
- Integration with external messaging systems
- Event sourcing pattern implementation
- CQRS (Command Query Responsibility Segregation) support

## Usage Examples

### Complete Trading Event Flow

```typescript
// Initialize producer for trading events
const tradingProducer = new ProducerService('trading_events', 'topic', [
  { queue: 'order_processing', routingKey: 'orders.*' },
  { queue: 'market_clearing', routingKey: 'market.*' },
  { queue: 'notifications', routingKey: 'notify.*' },
]);

// Initialize consumers
const orderConsumer = new ConsumerService();
const notificationConsumer = new ConsumerService();

// Set up order processing consumer
await orderConsumer.consumeMessage('order_processing', async (orderData) => {
  console.log('Processing new order:', orderData);
  await orderService.processOrder(orderData);

  // Publish order confirmation
  await tradingProducer.publishMessage('trading_events', 'notify.user', {
    userId: orderData.userId,
    type: 'ORDER_CONFIRMATION',
    message: `Order ${orderData.orderId} processed successfully`,
  });
});

// Set up notification consumer
await notificationConsumer.consumeMessage(
  'notifications',
  async (notification) => {
    console.log('Sending notification:', notification);
    await notificationService.sendNotification(notification);
  },
);
```

### Market Data Distribution

```typescript
// Real-time market data publisher
const marketDataProducer = new ProducerService('market_data', 'fanout', [
  { queue: 'dashboard_updates', routingKey: '' },
  { queue: 'analytics_feed', routingKey: '' },
  { queue: 'api_cache_updates', routingKey: '' },
]);

// Publish market update
await marketDataProducer.publishMessage('market_data', '', {
  timestamp: new Date().toISOString(),
  prices: {
    SOLAR_001: 45.5,
    WIND_002: 42.25,
    HYDRO_003: 48.75,
  },
  volumes: {
    SOLAR_001: 1000,
    WIND_002: 750,
    HYDRO_003: 500,
  },
});
```

## Dependencies

### External Dependencies

- `amqp-connection-manager`: Resilient connection management
- `amqplib`: Core AMQP client library
- `@nestjs/microservices`: NestJS microservices support

### Internal Dependencies

- Common module: Shared utilities and logging
- Various business modules: Event publishing integration

## Development Notes

### Testing Strategy

- Unit tests for producer and consumer services
- Integration tests with local RabbitMQ instance
- Load testing for high-throughput scenarios
- End-to-end tests for complete message flows

### Debugging Tools

- RabbitMQ Management UI for queue monitoring
- Message tracing for flow analysis
- Performance profiling for optimization
- Error tracking and alerting

This module provides the foundation for scalable, event-driven communication within the energy trading platform, enabling loose coupling between services and supporting complex workflow orchestration through reliable message passing.
