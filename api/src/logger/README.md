# Logger Module

## Overview

The Logger module provides comprehensive logging capabilities for the HedgeIoT platform, capturing system activities, API requests, user interactions, and operational events. It supports both real-time monitoring and historical audit trail maintenance for security, debugging, and compliance purposes.

## Purpose

- Capture and store system activity logs
- Maintain audit trails for compliance and security
- Support debugging and troubleshooting
- Monitor API usage and performance
- Track user interactions and system events
- Provide log querying and filtering capabilities

## Key Components

### Controller: `LoggerController`

Provides REST endpoints for accessing logged data.

#### Endpoints:

- `GET /log` - Retrieve system logs with optional user filtering

### Service: `LoggerService`

Contains business logic for log management and querying.

#### Key Methods:

- `createLog(log)` - Create new log entry (currently under development)
- `getLogs(userId?)` - Retrieve logs with optional user filtering

### Entity: `Log`

Represents a system log entry in the database.

#### Key Fields:

- `lg_id` - Primary key
- `lg_statusCode` - HTTP status code (for API requests)
- `lg_method` - HTTP method (GET, POST, PATCH, DELETE)
- `lg_url` - Request URL or endpoint
- `lg_body` - Request body (JSON format)
- `lg_query` - Query parameters (JSON format)
- `lg_timestamp` - Log creation timestamp

#### Planned Relationships:

- `lg_fk_user_id` - User who initiated the action (currently commented out)

## Logging Architecture

### Integration Points

The Logger module integrates with the **Common Module's LoggerMiddleware** to automatically capture HTTP requests:

```typescript
// From common/middleware/logger.middleware.ts
async use(req: Request, res: Response, next: NextFunction) {
  const log: Partial<Log> = {
    lg_method: req.method,
    lg_url: req.baseUrl,
    lg_statusCode: res.statusCode,
    lg_body: JSON.stringify(req.body),
    lg_query: JSON.stringify(req.query)
  };

  await this.createLog(log);
}
```

### Log Types

1. **HTTP Request Logs**: API endpoint access and parameters
2. **Authentication Logs**: Login attempts and token operations
3. **Business Logic Logs**: Order creation, asset management, etc.
4. **System Event Logs**: Scheduled tasks, background processes
5. **Error Logs**: Exceptions and system errors

## Data Structure

### Log Entry Schema

```typescript
interface LogEntry {
  lg_id: number; // Unique identifier
  lg_statusCode: number | null; // HTTP status (200, 404, 500, etc.)
  lg_method: string; // HTTP method
  lg_url: string; // Request endpoint
  lg_body: string | null; // Request body (JSON)
  lg_query: string | null; // Query parameters (JSON)
  lg_timestamp: string; // When log was created
  // lg_fk_user_id: User;           // Future: Associated user
}
```

### Database Schema

```sql
CREATE TABLE log (
  lg_id SERIAL PRIMARY KEY,
  lg_statusCode INTEGER,
  lg_method VARCHAR,
  lg_url VARCHAR,
  lg_body JSON,
  lg_query JSON,
  lg_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  -- lg_fk_user_id INTEGER REFERENCES users(usr_id)  -- Future implementation
);
```

## API Documentation

### Get System Logs

```http
GET /log

Query Parameters:
- id: User ID to filter logs (optional, currently not implemented)

Response: Log[]
```

**Response Example:**

```json
[
  {
    "lg_id": 1,
    "lg_method": "POST",
    "lg_url": "/order",
    "lg_statusCode": 201,
    "lg_body": "{\"ord_direction\":\"BUY\",\"ord_price\":50}",
    "lg_query": "{}",
    "lg_timestamp": "2023-01-01T10:30:00Z"
  },
  {
    "lg_id": 2,
    "lg_method": "GET",
    "lg_url": "/analytics/totals",
    "lg_statusCode": 200,
    "lg_body": null,
    "lg_query": "{\"date\":\"2023-01-01\"}",
    "lg_timestamp": "2023-01-01T10:31:00Z"
  }
]
```

## Current Implementation Status

### ⚠️ Development Notice

The Logger module is currently **under active development** with several features marked as TODO:

#### Implemented Features:

- ✅ Log entity structure
- ✅ Basic controller and service setup
- ✅ Integration with LoggerMiddleware
- ✅ Database table schema

#### Pending Features:

- 🚧 `createLog()` method implementation
- 🚧 `getLogs()` method implementation
- 🚧 User relationship integration
- 🚧 Advanced filtering capabilities
- 🚧 Log retention policies
- 🚧 Performance optimization

### Development Priorities

1. **Complete Service Methods**: Implement actual database operations
2. **User Association**: Link logs to authenticated users
3. **Filtering Enhancement**: Advanced query capabilities
4. **Performance**: Indexing and pagination for large datasets

## Integration with Common Module

### Middleware Integration

The LoggerMiddleware (in Common module) automatically creates logs for all HTTP requests:

```typescript
// Automatic logging for all requests
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    if (process.env.LOGGING) {
      const log = {
        lg_method: req.method,
        lg_url: req.baseUrl,
        lg_statusCode: res.statusCode,
        lg_body: req.body ? JSON.stringify(req.body) : null,
        lg_query: req.query ? JSON.stringify(req.query) : null,
      };

      await this.loggerService.createLog(log);
    }
  }
}
```

### Environment-Based Control

```env
LOGGING=true  # Enable/disable automatic request logging
```

## Security and Privacy Considerations

### Sensitive Data Handling

- **Password Filtering**: Exclude sensitive fields from request body logs
- **Token Masking**: Mask JWT tokens in authorization headers
- **Personal Data**: Consider GDPR implications for user activity logs

### Data Retention

- **Automatic Cleanup**: Implement log rotation and archival
- **Compliance**: Maintain logs for required audit periods
- **Storage Optimization**: Compress or archive old logs

### Access Control

- **Admin Access**: Restrict log viewing to administrators
- **User Filtering**: Allow users to view their own activity logs
- **Audit Logs**: Log access to the logging system itself

## Performance Considerations

### Database Optimization

- **Indexing**: Index timestamp and user_id fields for fast queries
- **Partitioning**: Partition by date for improved query performance
- **Bulk Inserts**: Batch log writes for high-throughput scenarios

### Storage Management

- **Log Rotation**: Automatic cleanup of old logs
- **Compression**: Compress historical log data
- **External Storage**: Consider external log aggregation systems

### Async Processing

```typescript
// Future implementation for high-performance logging
@Injectable()
export class AsyncLoggerService {
  private logQueue: LogEntry[] = [];

  async queueLog(log: LogEntry) {
    this.logQueue.push(log);
    if (this.logQueue.length >= 100) {
      await this.flushLogs();
    }
  }
}
```

## Monitoring and Alerting

### System Health Monitoring

- **Error Rate Tracking**: Monitor 4xx/5xx status codes
- **Performance Metrics**: Track response times and throughput
- **System Alerts**: Automatic notifications for critical events

### Log Analysis

- **Pattern Recognition**: Identify suspicious activity patterns
- **Usage Analytics**: Track API usage and popular endpoints
- **Error Debugging**: Trace error causes through log analysis

## Dependencies

- **TypeORM**: Database operations and entity management
- **NestJS Common**: Framework components and decorators
- **Swagger**: API documentation

## Related Modules

- **Common Module**: LoggerMiddleware for automatic request logging
- **Auth Module**: Authentication event logging
- **Users Module**: User activity tracking
- **Orders Module**: Trading activity logging
- **Settlement Module**: Financial operation logging

## Future Enhancements

### Advanced Features

- **Real-time Log Streaming**: WebSocket-based live log viewing
- **Log Aggregation**: Integration with ELK stack (Elasticsearch, Logstash, Kibana)
- **Metrics Dashboard**: Visual analytics for log data
- **Automated Alerting**: Smart notifications based on log patterns

### Enhanced Security

- **Log Integrity**: Digital signatures for tamper detection
- **Encryption**: Encrypt sensitive log data at rest
- **Audit Compliance**: SOX, GDPR, PCI-DSS compliance features

### Performance Optimization

- **Async Logging**: Non-blocking log operations
- **Log Sampling**: Statistical sampling for high-volume scenarios
- **Distributed Logging**: Multi-instance log aggregation

## Usage Examples

### Current Structure (when implemented)

```typescript
// Manual log creation
await loggerService.createLog({
  lg_method: 'POST',
  lg_url: '/order/123',
  lg_statusCode: 201,
  lg_body: JSON.stringify(orderData),
  lg_query: '{}',
  // lg_fk_user_id: authenticatedUser
});

// Retrieve all logs
const allLogs = await loggerService.getLogs();

// Filter by user (future)
const userLogs = await loggerService.getLogs('123');
```

### Integration Example

```typescript
// In a service method
async createOrder(orderData: CreateOrderDto) {
  try {
    const order = await this.orderRepo.save(orderData);

    // This will be automatically logged by LoggerMiddleware
    // Manual logging for business events:
    await this.loggerService.createLog({
      lg_method: 'BUSINESS',
      lg_url: 'order.created',
      lg_body: JSON.stringify({ orderId: order.ord_id })
    });

    return order;
  } catch (error) {
    // Error logging
    await this.loggerService.createLog({
      lg_method: 'ERROR',
      lg_url: 'order.creation.failed',
      lg_body: JSON.stringify({ error: error.message })
    });
    throw error;
  }
}
```

---

**Note**: This module is under active development. Many features are planned but not yet implemented. Check the service methods for current TODO comments and implementation status.
