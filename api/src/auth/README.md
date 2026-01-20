# Authentication Module

## Overview

The Authentication module provides comprehensive user authentication and authorization functionality for the HedgeIoT platform. It implements JWT-based authentication with access and refresh tokens, user registration with company creation, and role-based access control integration.

## Purpose

- Secure user authentication and session management
- JWT token-based authorization system
- User registration with integrated company setup
- Password security with bcrypt hashing
- Token refresh capabilities
- Integration with role-based access control

## Key Components

### Controller: `AuthController`

Handles HTTP requests for authentication operations.

#### Endpoints:

- `POST /auth/login` - User authentication
- `POST /auth/logout` - User logout (requires authentication)
- `POST /auth/register` - New user and company registration
- `GET /auth/refresh` - Refresh access token

### Service: `AuthService`

Contains the core authentication business logic.

#### Key Methods:

- `logIn(email, password)` - Authenticate user and generate tokens
- `register(data)` - Register new user with company
- `logout(userId)` - Handle user logout
- `validateUser(email, password)` - Validate user credentials
- `generateTokens(user)` - Create JWT tokens
- `hashPassword(password)` - Secure password hashing

### Strategies

#### `AccessTokenStrategy`

JWT strategy for validating access tokens.

- **Type**: `jwt` (Passport strategy)
- **Token Source**: Authorization header (Bearer token)
- **Validation**: Extracts and validates JWT payload
- **User Loading**: Retrieves user details from database

#### `RefreshTokenStrategy`

JWT strategy for handling token refresh operations.

- **Purpose**: Validate refresh tokens for token renewal
- **Security**: Separate secret/configuration from access tokens

### Guards

#### `AccessTokenGuard`

Protects routes requiring authentication.

```typescript
@UseGuards(AccessTokenGuard)
@Get('/protected-route')
```

#### `RefreshTokenGuard`

Protects refresh token endpoint.

```typescript
@UseGuards(RefreshTokenGuard)
@Get('/auth/refresh')
```

## DTOs (Data Transfer Objects)

### `LogInUserRequestDto`

User login credentials validation.

```typescript
{
  email: string; // Valid email format
  password: string; // 4-20 chars, letters, numbers, special chars
}
```

**Password Requirements:**

- Minimum 4 characters, maximum 20 characters
- Must contain letters (upper and lower case)
- Must contain numbers or special characters
- Regex pattern: `/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/`

### `LogInUserResponseDto`

Login response structure.

```typescript
{
  user: Partial<User>;
  tokens: {
    accessToken: string;
    refreshToken: string;
  }
}
```

### `RegisterRequestDto`

User registration with company creation.

```typescript
{
  company: CreateCompanyDto;
  user: CreateUserDto;
  // documents: any; // Future implementation
}
```

## Security Features

### Password Security

- **Hashing**: bcryptjs with salt rounds
- **Validation**: Complex password requirements
- **Storage**: Only hashed passwords stored

### JWT Token System

- **Access Tokens**: Short-lived for API access
- **Refresh Tokens**: Longer-lived for token renewal
- **Secrets**: Environment-based configuration
- **Payload**: User identification and claims

### Guards and Middleware

- **Access Control**: Route-level authentication guards
- **Token Validation**: Automatic JWT verification
- **User Context**: Authenticated user injection

## Business Logic

### Authentication Flow

1. **Login Request**: User submits email/password
2. **Credential Validation**: Check against database
3. **Password Verification**: bcrypt comparison
4. **Token Generation**: Create access and refresh tokens
5. **Response**: Return user data and tokens

### Registration Flow

1. **Data Validation**: Validate user and company data
2. **Company Creation**: Create company entity first
3. **User Creation**: Create user linked to company
4. **Credential Storage**: Hash and store password
5. **Role Assignment**: Assign default user roles
6. **Response**: Return success confirmation

### Token Management

- **Access Token**: Used for API requests (short expiry)
- **Refresh Token**: Used to get new access tokens (long expiry)
- **Token Validation**: Passport strategies handle verification
- **User Context**: Tokens provide user identification

## API Documentation

### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

Response:
{
  "user": { "usr_id": 1, "usr_email": "user@example.com", ... },
  "tokens": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

### Register

```http
POST /auth/register
Content-Type: application/json

{
  "company": {
    "cmp_name": "Energy Corp",
    "cmp_email": "contact@energycorp.com"
  },
  "user": {
    "usr_first_name": "John",
    "usr_last_name": "Doe",
    "usr_email": "john@energycorp.com",
    "usr_password": "SecurePass123!"
  }
}
```

### Logout

```http
POST /auth/logout
Authorization: Bearer <access_token>
```

### Refresh Token

```http
GET /auth/refresh
Authorization: Bearer <refresh_token>
```

## Dependencies

- **@nestjs/jwt**: JWT token management
- **@nestjs/passport**: Authentication strategies
- **@nestjs/config**: Environment configuration
- **bcryptjs**: Password hashing
- **passport-jwt**: JWT passport strategy
- **class-validator**: DTO validation

## Related Modules

- **Users Module**: User entity and management
- **Company Module**: Company creation during registration
- **Roles Module**: Role-based access control
- **RabbitMQ Module**: Event publishing for registration

## Environment Configuration

Required environment variables:

```env
JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
```

## Security Considerations

- **Password Requirements**: Strong password policy enforcement
- **Token Expiration**: Appropriate token lifetime settings
- **Secret Management**: Environment-based JWT secrets
- **HTTPS Only**: Production requires secure transport
- **Rate Limiting**: Consider implementing login rate limiting

## Error Handling

- **401 Unauthorized**: Invalid credentials or expired tokens
- **400 Bad Request**: Invalid input data
- **403 Forbidden**: Account restrictions or permissions
- **500 Internal Error**: System-level authentication errors

## Usage Examples

### Protecting Routes

```typescript
@Controller('protected')
export class ProtectedController {
  @UseGuards(AccessTokenGuard)
  @Get('/data')
  getProtectedData(@Req() req: any) {
    const user = req.user; // Authenticated user
    return this.dataService.getUserData(user.usr_id);
  }
}
```

### Custom Authentication Logic

```typescript
// In a service
async validateAndExecute(token: string) {
  const decoded = this.jwtService.verify(token);
  const user = await this.userService.findById(decoded.sub);
  // Execute authenticated operation
}
```

## Future Enhancements

- Multi-factor authentication (MFA)
- Social login integration
- Session management improvements
- Advanced rate limiting
- Account lockout mechanisms
- Password reset functionality
