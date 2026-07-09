# Notifications Module

## Overview

The Notifications module provides comprehensive event-driven messaging and user alert functionality within the energy trading platform. It manages the creation, delivery, and lifecycle of system and user-generated notifications, ensuring timely communication of important events, trading updates, and system status changes to platform users.

## Key Features

- **Multi-Channel Notification Delivery**: Support for various notification types and delivery mechanisms
- **Role-Based Targeting**: Send notifications based on user roles and company affiliations
- **Event-Driven Architecture**: Automated notification triggers for system and trading events
- **Notification Lifecycle Management**: Read/unread status tracking, deletion, and cleanup
- **Automated Cleanup**: Scheduled tasks for maintaining notification data hygiene
- **Company-Wide Broadcasting**: Send notifications to entire companies or specific user groups

## Architecture

### Entity Structure

**Notification Entity (`notification.entity.ts`)**

```typescript
export class Notification {
  @PrimaryGeneratedColumn()
  ntf_id: number;

  @Column({ nullable: true })
  ntf_message: string;

  @Column({ default: NotificationStatusEnum.UNREAD })
  ntf_status: string; // READ | UNREAD

  @Column()
  ntf_type: string; // SYSTEM | ACTION

  @Column()
  ntf_event: string;

  @ManyToOne(() => User, (item: User) => item.usr_notifications, {
    onDelete: 'CASCADE',
  })
  ntf_user: User;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  ntf_date_created: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  ntf_date_updated: string;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  ntf_date_deleted?: Date;
}
```

### Notification Types

**NotificationTypeEnum**

- `SYSTEM`: Triggered by system events (e.g., errors, automated processes)
- `ACTION`: Triggered by user actions (e.g., order placements, market clearing)

**NotificationStatusEnum**

- `READ`: User has viewed the notification
- `UNREAD`: Notification pending user attention

### Data Transfer Objects

**sendNoticationToCompanyDto**

- `status`: Notification status (READ/UNREAD)
- `type`: Notification type (SYSTEM/ACTION)
- `event`: Event identifier triggering the notification
- `message`: Human-readable notification content

## API Endpoints

### Authentication Required

All endpoints require valid JWT authentication.

### GET /notification/list

**Description**: Retrieve all notifications (admin function)
**Response**: Array of all notifications with user relations
**Example Response**:

```json
[
  {
    "ntf_id": 1,
    "ntf_message": "Market clearing completed successfully",
    "ntf_status": "UNREAD",
    "ntf_type": "SYSTEM",
    "ntf_event": "MARKET_CLEARING_COMPLETE",
    "ntf_date_created": "2024-01-15T10:30:00Z",
    "ntf_user": {
      "usr_id": 1,
      "usr_username": "trader@company.com"
    }
  }
]
```

### GET /notification/user/:usr_id

**Description**: Retrieve all notifications for a specific user
**Parameters**:

- `usr_id`: User ID (number)
  **Response**: Array of user notifications ordered by creation date (newest first)
  **Example Response**:

```json
[
  {
    "ntf_id": 2,
    "ntf_message": "Your order #ORD_001 has been matched",
    "ntf_status": "UNREAD",
    "ntf_type": "ACTION",
    "ntf_event": "ORDER_MATCHED",
    "ntf_date_created": "2024-01-15T11:00:00Z",
    "ntf_user": {
      "usr_id": 5,
      "usr_username": "trader@energycorp.com"
    }
  }
]
```

### POST /notification/company/:cmp_id

**Description**: Send notification to all users within a company
**Parameters**:

- `cmp_id`: Company ID (number)
  **Request Body**: sendNoticationToCompanyDto
  **Example Request**:

```json
{
  "status": "UNREAD",
  "type": "SYSTEM",
  "event": "MAINTENANCE_SCHEDULED",
  "message": "System maintenance scheduled for tonight 2:00 AM - 4:00 AM UTC"
}
```

**Response**: Array of created notifications
**Note**: This endpoint might be hidden/restricted based on user permissions

### PATCH /notification/:ntf_id/read

**Description**: Mark specific notification as read
**Parameters**:

- `ntf_id`: Notification ID (number)
  **Response**: Updated notification object
  **Example Response**:

```json
{
  "ntf_id": 1,
  "ntf_status": "READ",
  "ntf_message": "Market clearing completed successfully",
  "ntf_date_updated": "2024-01-15T12:00:00Z"
}
```

### PATCH /notification/user/:usr_id/read

**Description**: Mark all notifications as read for a specific user
**Parameters**:

- `usr_id`: User ID (number)
  **Response**: Array of updated notifications

### DELETE /notification/:ntf_id

**Description**: Soft delete a specific notification
**Parameters**:

- `ntf_id`: Notification ID (number)
  **Response**: Deletion confirmation
  **Example Response**:

```json
{
  "message": "Notification soft deleted",
  "ntf_id": 1
}
```

### DELETE /notification/user/:usr_id

**Description**: Soft delete all notifications for a specific user
**Parameters**:

- `usr_id`: User ID (number)
  **Response**: Deletion summary
  **Example Response**:

```json
{
  "message": "All notifications for user soft deleted",
  "usr_id": 5,
  "ntfIds": [1, 2, 3, 4]
}
```

## Service Layer

### Core Service Methods

#### `list(): Promise<Notification[]>`

- Retrieves all notifications with user relations
- Used for administrative oversight and system monitoring

#### `getUsersNotifications(usr_id: number): Promise<Notification[]>`

- Gets user-specific notifications ordered by creation date
- Primary method for user notification interfaces

#### `sendNotificationToAllUsers(data: NotificationData): Promise<Notification[]>`

- Broadcasts notifications to all platform users
- Used for system-wide announcements and critical updates

#### `sendNotificationByRole(roles: string[], data: NotificationData): Promise<Notification[]>`

- Sends notifications to users with specific roles within companies
- Enables role-based communication (e.g., notify all traders, all admins)

#### `sendNotificationToCompany(data: CompanyNotificationData): Promise<Notification[]>`

- Sends notifications to all users within a specific company
- Company-scoped communication for organization-specific events

#### `readNotification(ntf_id: number): Promise<Notification>`

- Marks individual notification as read
- Updates notification status and timestamp

#### `readAllNotificationOfUser(usr_id: number): Promise<Notification[]>`

- Marks all user notifications as read
- Bulk read operation for user convenience

#### `deleteNotification(ntf_id: number): Promise<object>`

- Soft deletes individual notification
- Maintains audit trail while removing from active view

#### `deleteAllNotificationsOfUser(usr_id: number): Promise<object>`

- Soft deletes all user notifications
- User privacy and data management functionality

### Maintenance Service Methods

#### `cleanupOldSystemNotifications(): Promise<CleanupResult>`

- Removes SYSTEM notifications older than 2 days
- Prevents database bloat from automated system notifications

#### `hardDeleteOldSoftDeletedNotifications(): Promise<CleanupResult>`

- Permanently removes soft-deleted notifications older than 2 days
- Final cleanup phase for complete data removal

## Scheduled Tasks

### Automated Cleanup Tasks (`notification.task.ts`)

#### Daily System Notification Cleanup

**Schedule**: Every day at 2:00 AM UTC
**Function**: `cleanupOldSystemNotifications()`
**Purpose**: Remove old SYSTEM notifications to maintain database performance
**Retention**: 2 days for SYSTEM notifications

#### Daily Hard Delete Cleanup

**Schedule**: Every day at 2:02 AM UTC
**Function**: `hardDeleteOldSoftDeletedNotifications()`
**Purpose**: Permanently remove soft-deleted notifications
**Retention**: 2 days for soft-deleted notifications

**Cron Configuration**:

```typescript
@Cron('0 0 2 * * *', {
  name: 'cleanup-old-system-notifications',
  timeZone: 'UTC',
})
```

## Business Logic

### Notification Lifecycle

**Creation Flow**

1. Event triggers notification requirement
2. Target audience determination (user, role, company, all users)
3. Notification entity creation with appropriate metadata
4. Database persistence and immediate availability

**Status Management**

- Default status: `UNREAD`
- User interaction updates status to `READ`
- Bulk operations support for user convenience
- Status tracking for analytics and user experience

**Cleanup Lifecycle**

- SYSTEM notifications: Auto-deleted after 2 days
- User notifications: Persist until manually deleted
- Soft delete: 2-day grace period before hard delete
- Hard delete: Permanent removal from database

### Targeting Strategies

**User-Specific Notifications**

- Direct notification to individual users
- Personal account activities, order updates, alerts

**Role-Based Notifications**

- Target users by company roles (trader, admin, observer)
- Market segment or function-specific communications
- Compliance and regulatory notifications

**Company-Wide Notifications**

- Organizational announcements and updates
- Company-specific market events
- Administrative communications

**Platform-Wide Notifications**

- System maintenance announcements
- Platform feature updates
- Critical system alerts

## Integration Points

### User Module Integration

- Notification delivery to user accounts
- User preference management (future enhancement)
- Account lifecycle notifications

### Company Module Integration

- Company-scoped notification broadcasting
- Role-based targeting within organizations
- Organizational event notifications

### Auth Module Integration

- Authentication-required access control
- User session-based notification retrieval
- Security event notifications

### Orders Module Integration

- Order lifecycle event notifications
- Trade confirmation alerts
- Market matching notifications

### Analytics Module Integration

- Notification delivery analytics
- User engagement metrics
- Communication effectiveness tracking

## Security Considerations

### Access Control

- User can only access their own notifications
- Company notifications respect organizational boundaries
- Admin functions require elevated permissions
- Role-based notification targeting validates permissions

### Data Privacy

- Soft delete preserves audit trails temporarily
- Hard delete ensures complete data removal
- User-initiated deletion respects privacy rights
- Notification content sanitization

### Rate Limiting

- Prevent notification spam and abuse
- System notification throttling
- User action-based notification limits
- Resource usage optimization

## Performance Considerations

### Database Optimization

- Indexed user relationships for fast retrieval
- Efficient queries with proper joins
- Pagination support for large notification sets
- Cleanup tasks prevent database bloat

### Caching Strategy

- User notification counts for UI indicators
- Read status caching for responsive interfaces
- Company user lists for broadcast operations
- Role-based targeting optimization

### Scalability

- Asynchronous notification processing
- Batch operations for bulk notifications
- Queue-based delivery for high volume
- Background task processing

## Error Handling

### Common Error Scenarios

- Invalid user ID in notification requests
- Company not found for broadcasting
- Notification not found for read/delete operations
- Database constraints and relationship violations

### Error Response Patterns

- 404: Resource not found (user, company, notification)
- 400: Invalid input data or malformed requests
- 500: Database connection or constraint violations
- Detailed error logging for debugging

## Future Enhancements

### Planned Features

- Real-time notification delivery (WebSocket/SSE)
- Email and SMS notification channels
- User notification preferences and settings
- Notification templates and localization
- Push notifications for mobile applications
- Advanced filtering and search capabilities

### Integration Roadmap

- Firebase Cloud Messaging integration
- External communication service providers
- Advanced analytics and reporting
- Machine learning for notification prioritization
- Integration with trading platform events

## Usage Examples

### System Event Notification

```typescript
// Notify all users about system maintenance
await notificationService.sendNotificationToAllUsers({
  event: 'SYSTEM_MAINTENANCE',
  message: 'Scheduled maintenance tonight 2:00-4:00 AM UTC',
  type: NotificationTypeEnum.SYSTEM,
});
```

### Role-Based Market Alert

```typescript
// Notify all traders about market conditions
await notificationService.sendNotificationByRole(['TRADER'], {
  event: 'MARKET_VOLATILITY_ALERT',
  message: 'High volatility detected in energy markets',
  type: NotificationTypeEnum.SYSTEM,
});
```

### Company Announcement

```typescript
// Send company-specific notification
await notificationService.sendNotificationToCompany({
  cmp_id: companyId,
  event: 'COMPANY_NEWS',
  message: 'New trading limits effective immediately',
  type: NotificationTypeEnum.ACTION,
});
```

### User Notification Management

```typescript
// Get user notifications for dashboard
const userNotifications =
  await notificationService.getUsersNotifications(userId);

// Mark notification as read
await notificationService.readNotification(notificationId);

// Clear all user notifications
await notificationService.readAllNotificationOfUser(userId);
```

## Dependencies

### Internal Dependencies

- User module (user entity relationships)
- Company module (company entity relationships)
- Common module (shared utilities and validation)

### External Dependencies

- TypeORM: Database ORM and entity management
- NestJS Schedule: Cron job scheduling for cleanup tasks
- class-validator: DTO validation
- Swagger: API documentation

## Development Notes

### Testing Strategy

- Unit tests for service methods
- Integration tests for database operations
- E2E tests for notification workflows
- Load testing for bulk notification scenarios
- Cleanup task testing with time manipulation

### Monitoring and Observability

- Notification delivery metrics
- Cleanup task execution monitoring
- Database performance for notification queries
- User engagement with notifications
- Error rates and failure analysis

This module provides the foundation for comprehensive communication within the energy trading platform, ensuring users receive timely and relevant information about platform activities, market events, and system status changes.
