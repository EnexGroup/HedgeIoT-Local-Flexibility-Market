# Common Module

## Overview

The Common module provides shared utilities, guards, middleware, and types used across the entire HedgeIoT application. This module contains reusable components that enforce security, logging, and common functionality throughout the API.

## Purpose

- Provide shared authentication and authorization guards
- Implement global request logging middleware
- Define role-based access control decorators and guards
- Store global types and interfaces
- Centralize common functionality for reuse across modules

## Key Components

### Guards

#### `AccessTokenGuard`

JWT-based authentication guard for protecting routes.

```typescript
@Injectable()
export class AccessTokenGuard extends AuthGuard('jwt') {}
```

**Usage:**

```typescript
@UseGuards(AccessTokenGuard)
@Get('/protected')
protectedEndpoint() { /* ... */ }
```

**Features:**

- Validates JWT access tokens
- Integrates with Passport JWT strategy
- Automatically injects authenticated user into request
- Returns 401 Unauthorized for invalid/missing tokens

#### `RefreshTokenGuard`

Specialized guard for refresh token validation.

```typescript
@Injectable()
export class RefreshTokenGuard extends AuthGuard('jwt-refresh') {}
```

**Usage:**

```typescript
@UseGuards(RefreshTokenGuard)
@Get('/auth/refresh')
refreshTokens() { /* ... */ }
```

**Features:**

- Validates refresh tokens specifically
- Uses separate JWT strategy for refresh tokens
- Enables secure token renewal process

#### `RolesGuard`

Role-based access control guard for fine-grained permissions.

```typescript
@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean;
  matchRoles(allowedRoles: string[], userRoles: string[]): boolean;
}
```

**Usage:**

```typescript
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(['Admin', 'Moderator'])
@Get('/admin-only')
adminEndpoint() { /* ... */ }
```

**Features:**

- Checks user roles against required roles
- Flexible role matching (any of the specified roles)
- Integrates with authentication guards
- Graceful handling of missing user or role data

### Decorators

#### `@Roles(roles: string[])`

Metadata decorator for specifying required roles.

```typescript
export const Roles = Reflector.createDecorator<string[]>();
```

**Features:**

- Type-safe role specification
- Works with RolesGuard for enforcement
- Supports multiple roles per endpoint
- Built on NestJS Reflector pattern

**Examples:**

```typescript
@Roles(['Admin'])           // Admin only
@Roles(['Admin', 'User'])   // Admin OR User
@Roles(['Moderator'])       // Moderator only
```

### Middleware

#### `LoggerMiddleware`

Global request logging middleware for audit and debugging.

```typescript
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void;
  createLog(log: Log): Promise<any>;
}
```

**Features:**

- Logs all incoming HTTP requests
- Captures request method, URL, and status code
- Extracts and logs request body and query parameters
- Attempts to identify authenticated user from JWT
- Stores logs in database for audit trail
- Environment-based logging control

**Logged Information:**

- HTTP method (GET, POST, etc.)
- Request URL/endpoint
- Request body (when present)
- Query parameters (when present)
- Response status code
- User ID (when authenticated)

**Configuration:**

```typescript
// In app.module.ts
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
```

### Types Directory

Central location for global types and interfaces.

**Purpose:**

- Store application-wide type definitions
- Define common enums and constants
- Provide shared interfaces
- Maintain type consistency across modules

**Structure:**

- Global enums (status codes, types, etc.)
- Common interfaces
- Utility types
- Shared constants

## Security Architecture

### Authentication Flow

1. **Request**: Client sends request with JWT token
2. **Guard**: AccessTokenGuard validates token
3. **Strategy**: JWT strategy decodes and verifies token
4. **User**: Authenticated user injected into request
5. **Authorization**: RolesGuard checks permissions (if applied)
6. **Execution**: Controller method executes with user context

### Role-Based Access Control (RBAC)

```typescript
// Define required roles
@Roles(['Admin', 'Moderator'])
@UseGuards(AccessTokenGuard, RolesGuard)
@Post('/sensitive-operation')
async sensitiveOperation(@Req() req: any) {
  const user = req.user; // Authenticated and authorized user
  // ... operation logic
}
```

### Guard Composition

Guards can be combined for layered security:

```typescript
@UseGuards(AccessTokenGuard)           // Authentication only
@UseGuards(AccessTokenGuard, RolesGuard) // Authentication + Authorization
```

## Logging and Auditing

### Request Logging

All requests are automatically logged with:

- Timestamp and request details
- User identification (when authenticated)
- Request payload and parameters
- Response status codes

### Database Storage

Logs are persisted to the database for:

- Audit trail maintenance
- Security monitoring
- Performance analysis
- Debugging support

### Privacy Considerations

- Sensitive data filtering (passwords, tokens)
- User identification without exposing credentials
- Configurable logging levels

## Dependencies

- **@nestjs/common**: Core NestJS decorators and interfaces
- **@nestjs/jwt**: JWT token handling
- **@nestjs/passport**: Authentication strategies
- **express**: HTTP request/response types
- **TypeORM**: Database logging operations

## Environment Configuration

```env
# Logging control
LOGGING=true

# JWT configuration (used by guards)
JWT_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_key
```

## Usage Patterns

### Basic Authentication

```typescript
@Controller('protected')
export class ProtectedController {
  @UseGuards(AccessTokenGuard)
  @Get()
  getData(@Req() req: any) {
    return this.service.getData(req.user.usr_id);
  }
}
```

### Role-Based Protection

```typescript
@Controller('admin')
export class AdminController {
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(['Admin'])
  @Delete('/users/:id')
  deleteUser(@Param('id') id: number) {
    return this.userService.delete(id);
  }
}
```

### Mixed Protection Levels

```typescript
@Controller('data')
export class DataController {
  @Get('/public')
  getPublicData() {
    /* No guards */
  }

  @UseGuards(AccessTokenGuard)
  @Get('/private')
  getPrivateData(@Req() req: any) {
    /* Authentication required */
  }

  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(['Admin'])
  @Get('/admin')
  getAdminData() {
    /* Admin role required */
  }
}
```

## Error Handling

- **401 Unauthorized**: Invalid or missing JWT token
- **403 Forbidden**: Insufficient permissions/roles
- **500 Internal Server Error**: Middleware or guard failures

## Performance Considerations

- Guards execute on every protected request
- Logging middleware runs on all requests
- Database logging may impact performance under high load
- Consider async logging for better performance

## Security Best Practices

- Always validate tokens on protected routes
- Use principle of least privilege for role assignments
- Regularly rotate JWT secrets
- Monitor logs for suspicious activity
- Implement rate limiting on authentication endpoints

## Related Modules

- **Auth Module**: Provides authentication strategies
- **Users Module**: User entity and role relationships
- **Roles Module**: Role definitions and management
- **Logger Module**: Enhanced logging capabilities

## Future Enhancements

- Audit log analysis tools
- Real-time security monitoring
- Advanced rate limiting
- IP-based access controls
- Session management improvements
