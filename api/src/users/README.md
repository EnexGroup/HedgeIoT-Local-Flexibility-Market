# Users Module

## Overview

The Users module manages user account lifecycle, profile management, and authentication integration within the energy trading platform. It provides comprehensive user management capabilities including account creation, profile updates, company association, credential management, and user activity tracking.

## Key Features

- **User Account Management**: Complete CRUD operations for user accounts
- **Company Association**: Link users to specific energy trading companies
- **Credential Management**: Secure password handling and authentication tokens
- **Profile Management**: User information and settings management
- **Account Status Control**: Active/inactive user status management
- **Notification Integration**: User-specific notification delivery

## Architecture

### Entity Structure

**User Entity (`user.entity.ts`)**

```typescript
export class User {
  @PrimaryGeneratedColumn()
  usr_id: number;

  @Column({ unique: true })
  usr_email: string;

  @Column()
  usr_name: string;

  @Column({ default: true })
  usr_active: boolean;

  // Relations
  @OneToOne(() => UserCredentials, { cascade: true, onDelete: 'CASCADE' })
  usr_credentials: UserCredentials;

  @ManyToOne(() => Company, { onDelete: 'CASCADE' })
  usr_company: Company;

  @OneToMany(() => Notification, (item) => item.ntf_user)
  usr_notifications: Notification[];

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  usr_date_created: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  usr_date_updated: string;
}
```

**UserCredentials Entity (`user-credentials.entity.ts`)**

```typescript
export class UserCredentials {
  @PrimaryGeneratedColumn()
  ucrd_id: number;

  @Column('text')
  ucrd_password: string;

  @Column('text', { nullable: true })
  ucrd_refresh_token: string;

  @Column({ default: true })
  ucrd_reset_password: boolean;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  ucrd_fk_usr_id: User;
}
```

**Key Relationships:**

- **User ↔ Company**: Many-to-One (users belong to companies)
- **User ↔ UserCredentials**: One-to-One (secure credential storage)
- **User ↔ Notifications**: One-to-Many (user notification history)

### Data Transfer Objects

**CreateUserDto**

- `usr_name`: User's full name (required)
- `usr_email`: Unique email address (required, validated)
- `password`: Secure password (required, validated with complexity rules)
- `usr_active`: Account status (optional, defaults to true)
- `refresh_token`: Authentication refresh token (optional)

**UpdateUserDTO**

- Partial type extending CreateUserDto
- Allows selective field updates

## API Endpoints

### Authentication Required

Most endpoints require valid JWT authentication (currently commented out in guards).

### GET /users

**Description**: Retrieve all users with company information
**Response**: Array of User entities with company relations
**Example Response**:

```json
[
  {
    "usr_id": 1,
    "usr_email": "trader@energycorp.com",
    "usr_name": "John Trader",
    "usr_active": true,
    "usr_date_created": "2024-01-15T10:00:00Z",
    "usr_date_updated": "2024-01-15T10:00:00Z",
    "usr_company": {
      "cmp_id": 1,
      "cmp_name": "Energy Corp Ltd",
      "cmp_status": "ACTIVE"
    }
  }
]
```

### GET /users/:id

**Description**: Retrieve specific user by ID
**Parameters**:

- `id`: User ID (number)
  **Response**: Single User entity
  **Error Responses**:
- 404: User not found

### POST /users/company/:id

**Description**: Create new user account for specific company
**Parameters**:

- `id`: Company ID (number)
  **Request Body**: CreateUserDto
  **Example Request**:

```json
{
  "usr_name": "Jane Energy",
  "usr_email": "jane@energycorp.com",
  "password": "SecureP@ss123",
  "usr_active": true
}
```

**Response**: Created User entity
**Error Responses**:

- 400: User already exists or invalid input
- 404: Company not found

### PATCH /users/:id

**Description**: Update existing user information
**Parameters**:

- `id`: User ID (number)
  **Request Body**: UpdateUserDTO (partial update)
  **Example Request**:

```json
{
  "usr_name": "Jane Energy Manager",
  "usr_active": false
}
```

**Response**: Updated User entity

### DELETE /users/:id

**Description**: Delete user account
**Parameters**:

- `id`: User ID (number)
  **Response**: HTTP 200 with deletion confirmation
  **Note**: Cascading deletes will remove associated credentials and update notification references

## Service Layer

### Core Service Methods

#### `createUser(user: CreateUserDto, cmp_id: number): Promise<User>`

**Description**: Creates new user account with secure credential storage
**Process**:

1. Validates company existence
2. Checks for duplicate email addresses
3. Creates user entity with company association
4. Generates secure password hash
5. Creates credential entity with transaction safety
6. Returns created user

**Transaction Safety**: Uses database transactions to ensure data consistency

#### `findUsers(): Promise<User[]>`

**Description**: Retrieves all users with company relationship data
**Usage**: Administrative user listing and management

#### `findUserById(id: number): Promise<User>`

**Description**: Retrieves specific user by ID
**Usage**: User profile display and management

#### `findUserByEmail(email: string): Promise<User>`

**Description**: Retrieves user by email with credentials and company data
**Relations**: Includes credentials, company, and company role information
**Usage**: Authentication and login processes

#### `updateUser(id: number, user: UpdateUserDTO): Promise<User>`

**Description**: Updates user information with validation
**Validation**: Checks user existence before update
**Usage**: Profile management and account modifications

#### `deleteUser(id: number): Promise<void>`

**Description**: Removes user account and cascading entities
**Cascading**: Automatically removes credentials and updates notifications

### Security Methods

#### `hashData(data: string): Promise<string>`

**Description**: Creates secure password hashes using bcrypt
**Salt Rounds**: 10 rounds for security/performance balance
**Usage**: Password storage and validation

## Business Logic

### User Lifecycle Management

**Account Creation Flow**

1. Company validation and existence check
2. Email uniqueness verification
3. Password complexity validation
4. Secure credential storage with hashing
5. Company association establishment
6. Account activation (default: active)

**Password Security**

- Minimum 4 characters, maximum 20 characters
- Must contain uppercase and lowercase letters
- Must contain numbers or special characters
- Secure bcrypt hashing with salt rounds
- Password reset functionality flag

**Account Status Management**

- Active/inactive status control
- Company-level access control
- Authentication integration
- Notification delivery control

### Company Integration

**User-Company Relationships**

- Users must belong to a company
- Company deletion cascades to users
- Role-based permissions through company
- Company status affects user access

**Multi-Tenant Support**

- Company-scoped user management
- Isolated user data per organization
- Role inheritance from company settings
- Cross-company user prevention

## Security Considerations

### Authentication Integration

- Secure password storage with bcrypt hashing
- Refresh token management for session persistence
- Password reset capability flag
- Email uniqueness enforcement

### Data Protection

- Sensitive credential separation in dedicated entity
- Cascade deletion for data consistency
- Input validation and sanitization
- Unique constraints for email addresses

### Access Control

- Company-scoped user access
- Role-based authorization through company relationships
- Account status enforcement
- Authentication token validation

## Integration Points

### Auth Module Integration

- User authentication and login processes
- JWT token generation and validation
- Password verification and reset functionality
- Session management and refresh tokens

### Company Module Integration

- User-company association management
- Role inheritance and permission delegation
- Company status affecting user access
- Organizational user management

### Notifications Module Integration

- User-specific notification delivery
- Notification history tracking
- User preference management (future enhancement)
- Account activity notifications

### Roles Module Integration

- Role-based access control through company
- Permission validation for user actions
- Energy market participant categorization
- Trading authorization management

## Performance Considerations

### Database Optimization

- Indexed email field for fast lookups
- Efficient relationship loading with proper joins
- Cascade operations for data consistency
- Transaction management for data integrity

### Caching Strategy

- User profile caching for frequent access
- Company association caching
- Authentication data caching
- Role permission caching

### Scalability

- Efficient user queries with selective field loading
- Paginated user listings for large datasets
- Optimized company user lookups
- Bulk user operations support

## Error Handling

### Common Error Scenarios

- Duplicate email during user creation
- Invalid company ID for user association
- User not found for update/delete operations
- Password complexity validation failures
- Database transaction failures

### Error Response Patterns

- 400: Bad request (validation failures, duplicates)
- 404: Resource not found (user, company)
- 500: Database connection or transaction issues
- Detailed error logging for debugging and monitoring

## Validation Rules

### Email Validation

- Must be valid email format
- Unique across all users
- Required field for account creation
- Case-insensitive duplicate checking

### Password Requirements

```typescript
@Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
  message: 'Password must contain letters,numbers and at least a special character'
})
```

- 4-20 character length
- Must contain uppercase letters
- Must contain lowercase letters
- Must contain numbers OR special characters
- No newlines allowed

### Name Validation

- Required string field
- No specific format restrictions
- Used for display and identification purposes

## Future Enhancements

### Planned Features

- User profile picture upload and management
- Email verification workflow
- Two-factor authentication (2FA)
- User preference management
- Advanced password policies
- Account lockout mechanisms
- User activity logging and audit trails

### Integration Roadmap

- External authentication providers (OAuth, SAML)
- User directory integration (LDAP, Active Directory)
- Advanced user analytics and reporting
- Mobile device management
- API key management for programmatic access

## Usage Examples

### Creating Company User

```typescript
// Create user for specific company
const newUser = await usersService.createUser(
  {
    usr_name: 'Energy Trader',
    usr_email: 'trader@company.com',
    password: 'SecurePass123!',
    usr_active: true,
  },
  companyId,
);

console.log('User created:', newUser.usr_id);
```

### User Authentication Flow

```typescript
// Find user by email for authentication
const user = await usersService.findUserByEmail('trader@company.com');

if (user && user.usr_credentials) {
  // Verify password and proceed with authentication
  const isValid = await bcrypt.compare(
    password,
    user.usr_credentials.ucrd_password,
  );
  if (isValid) {
    // Generate JWT tokens
  }
}
```

### User Management Operations

```typescript
// Get all users for admin panel
const allUsers = await usersService.findUsers();

// Update user profile
const updatedUser = await usersService.updateUser(userId, {
  usr_name: 'Updated Name',
  usr_active: false,
});

// Deactivate user account
await usersService.deleteUser(userId);
```

### Company User Listing

```typescript
// Get users by company (would require additional service method)
const companyUsers = await usersService
  .findUsers()
  .then((users) =>
    users.filter((user) => user.usr_company.cmp_id === companyId),
  );
```

## Dependencies

### Internal Dependencies

- Company module (user-company relationships)
- Roles module (permission management)
- Notifications module (user notifications)
- Auth module (authentication integration)

### External Dependencies

- TypeORM: Database ORM and entity management
- bcryptjs: Password hashing and security
- class-validator: DTO validation and constraints
- NestJS: Framework components and dependency injection

## Development Notes

### Testing Strategy

- Unit tests for service methods and validation logic
- Integration tests for database operations and transactions
- E2E tests for complete user lifecycle workflows
- Security testing for password handling and authentication
- Load testing for user creation and authentication endpoints

### Monitoring and Observability

- User creation and deletion metrics
- Authentication success/failure rates
- Password reset and security events
- Database transaction performance
- User activity and engagement analytics

This module provides the foundation for user management within the energy trading platform, ensuring secure account handling, proper company integration, and seamless authentication workflows for all platform participants.
