# Roles Module

## Overview

The Roles module implements role-based access control (RBAC) for the HedgeIoT platform, defining different types of energy market participants and their permissions. It provides the foundation for authorization and access control throughout the system.

## Purpose

- Define and manage user and company roles
- Implement role-based access control (RBAC)
- Control access to platform features based on participant type
- Support energy market participant categorization
- Provide authorization framework for other modules

## Key Components

### Controller: `RolesController`

Handles HTTP requests for role management operations.

#### Endpoints:

- `GET /roles` - Get all available roles
- `POST /roles` - Create new role (requires authentication)
- `PATCH /roles/:id` - Update existing role (requires authentication)
- `DELETE /roles/:id` - Delete role (requires authentication)

### Service: `RolesService`

Contains business logic for role management.

#### Key Methods:

- `findRoles(roles?)` - Retrieve all roles or specific roles by name
- `createRoles(role, description?)` - Create new role with optional description
- `updateRole(id, data)` - Update role information
- `deleteRole(id)` - Remove role from system

### Entity: `Roles`

Represents a role in the system.

#### Key Fields:

- `rl_id` - Primary key
- `rl_name` - Unique role identifier
- `rl_description` - Optional role description

#### Relationships:

- One-to-Many with `Company` (companies assigned to this role)

## Role Types

### Energy Market Participants

#### FSP (Flexibility Service Provider)

- **Description**: Companies providing flexibility services to the grid
- **Capabilities**:
  - Manage energy assets (generation/consumption/storage)
  - Submit buy/sell orders for flexibility
  - Create and manage portfolios
  - Participate in market trading
- **Typical Assets**: Solar panels, batteries, EV chargers, heat pumps

#### DSO (Distribution System Operator)

- **Description**: Grid operators managing local distribution networks
- **Capabilities**:
  - Monitor grid constraints and needs
  - Submit orders for grid balancing
  - Approve/reject asset registrations
  - Access system analytics and reports
- **Responsibilities**: Grid stability, asset validation, local balancing

#### TSO (Transmission System Operator)

- **Description**: Operators managing high-voltage transmission networks
- **Capabilities**:
  - System-wide grid monitoring
  - Large-scale balancing requirements
  - Inter-regional energy trading
  - System security coordination
- **Scope**: National/regional transmission grid

#### OPERATOR (Platform Operator)

- **Description**: HedgeIoT platform administrators
- **Capabilities**:
  - Full system administration
  - User and company management
  - System configuration
  - Analytics and reporting access
- **Permissions**: Complete system access

## Role-Based Access Control

### Authorization Framework

The Roles module integrates with the Common module's `RolesGuard` to enforce permissions:

```typescript
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(['FSP', 'DSO'])
@Get('/restricted-endpoint')
restrictedOperation() {
  // Only FSPs and DSOs can access this endpoint
}
```

### Permission Hierarchy

```
OPERATOR (Full Access)
├── System Administration
├── User/Company Management
├── Platform Configuration
└── All Market Operations

DSO (Grid Operations)
├── Asset Validation
├── Grid Monitoring
├── Local Balancing Orders
└── Regional Analytics

TSO (Transmission Operations)
├── System-wide Monitoring
├── Large-scale Balancing
├── Inter-regional Trading
└── System Security

FSP (Market Participation)
├── Asset Management
├── Portfolio Creation
├── Order Submission
└── Trading Participation
```

### Access Control Matrix

| Feature          | FSP | DSO | TSO | OPERATOR |
| ---------------- | --- | --- | --- | -------- |
| Asset Management | ✅  | ❌  | ❌  | ✅       |
| Asset Validation | ❌  | ✅  | ✅  | ✅       |
| Order Trading    | ✅  | ✅  | ✅  | ✅       |
| User Management  | ❌  | ❌  | ❌  | ✅       |
| System Analytics | 📊  | 📊  | 📊  | 📊       |
| Platform Config  | ❌  | ❌  | ❌  | ✅       |

_Legend: ✅ Full Access, ❌ No Access, 📊 Read-Only_

## Business Logic

### Role Assignment

1. **Company Registration**: Role assigned during company creation
2. **User Inheritance**: Users inherit company role permissions
3. **Role Validation**: Ensures role exists before assignment
4. **Permission Enforcement**: Guards check role permissions on each request

### Role Management

- **Creation**: New roles can be created with unique names
- **Updates**: Role descriptions can be modified
- **Deletion**: Roles can be removed if no companies are assigned
- **Querying**: Supports filtering by specific role names

## DTOs (Data Transfer Objects)

### `CreateRoleDto`

Role creation validation.

```typescript
{
  name: RolesEnum;          // Required: FSP, DSO, TSO, OPERATOR
  description?: string;     // Optional description
}
```

### `UpdateRoleDto`

Role update validation.

```typescript
{
  name?: RolesEnum;         // Optional role name update
  description?: string;     // Optional description update
}
```

### Role Enumeration

```typescript
export namespace RolesEnum {
  export const FSP = 'FSP';
  export const DSO = 'DSO';
  export const TSO = 'TSO';
  export const OPERATOR = 'OPERATOR';
}
```

## API Documentation

### Get All Roles

```http
GET /roles

Response: [
  {
    "rl_id": 1,
    "rl_name": "FSP",
    "rl_description": "Flexibility Service Provider"
  },
  {
    "rl_id": 2,
    "rl_name": "DSO",
    "rl_description": "Distribution System Operator"
  }
]
```

### Create Role

```http
POST /roles
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "FSP",
  "description": "Flexibility Service Provider managing distributed energy resources"
}
```

### Update Role

```http
PATCH /roles/1
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "description": "Updated role description"
}
```

### Delete Role

```http
DELETE /roles/1
Authorization: Bearer <access_token>
```

## Database Schema

### Roles Table

```sql
CREATE TABLE roles (
  rl_id SERIAL PRIMARY KEY,
  rl_name VARCHAR UNIQUE NOT NULL,
  rl_description VARCHAR,
  CONSTRAINT roles_name_check CHECK (rl_name IN ('FSP', 'DSO', 'TSO', 'OPERATOR'))
);
```

### Relationships

- **Referenced By**: `companies.cmp_fk_rl_id`
- **Cascade Rules**: Prevent role deletion if companies are assigned

## Integration with Authorization

### Guard Integration

```typescript
// In Common Module - RolesGuard
@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get(Roles, context.getHandler());
    if (!requiredRoles) return true;

    const { user } = context.switchToHttp().getRequest();
    return this.matchRoles(requiredRoles, user.company.role);
  }
}
```

### Controller Usage

```typescript
@Controller('assets')
export class AssetController {
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(['FSP']) // Only FSPs can create assets
  @Post()
  createAsset(@Body() assetData: CreateAssetDto) {
    return this.assetService.create(assetData);
  }

  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(['DSO', 'OPERATOR']) // DSOs and Operators can validate assets
  @Patch(':id/validate')
  validateAsset(@Param('id') id: number) {
    return this.assetService.validate(id);
  }
}
```

## Security Considerations

### Role Validation

- **Enum Validation**: Only predefined roles can be created
- **Uniqueness**: Role names must be unique
- **Assignment Validation**: Verify role exists before assignment
- **Permission Checking**: Guards validate role permissions on each request

### Access Control

- **Authentication Required**: Role management requires valid JWT token
- **Operator Permissions**: Only operators can manage roles
- **Company Isolation**: Users can only access their company's data
- **Audit Trail**: Role changes should be logged

## Performance Considerations

### Caching Strategy

- **Role Lookup**: Cache role definitions for fast permission checking
- **Permission Matrix**: Cache role-permission mappings
- **User Context**: Include role information in JWT payload

### Database Optimization

- **Indexed Queries**: Index role names for fast lookup
- **Minimal Relations**: Load only necessary role data
- **Connection Pooling**: Optimize database connections for role checks

## Dependencies

- **TypeORM**: Database operations and relationships
- **Class Validator**: DTO validation with enum constraints
- **NestJS Common**: Framework components and guards

## Related Modules

- **Common Module**: RolesGuard for authorization enforcement
- **Company Module**: Role assignment during company creation
- **Users Module**: Role-based access through company association
- **Auth Module**: Role information in JWT tokens

## Usage Examples

### Role Management

```typescript
// Create platform roles
const fspRole = await rolesService.createRoles(
  'FSP',
  'Flexibility Service Provider',
);
const dsoRole = await rolesService.createRoles(
  'DSO',
  'Distribution System Operator',
);

// Query specific roles
const marketRoles = await rolesService.findRoles(['FSP', 'DSO']);

// Update role description
await rolesService.updateRole(1, {
  description: 'Updated FSP description',
});
```

### Authorization Implementation

```typescript
@Controller('analytics')
export class AnalyticsController {
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(['OPERATOR']) // Admin-only analytics
  @Get('/system-overview')
  getSystemOverview() {
    return this.analyticsService.getSystemOverview();
  }

  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(['FSP', 'DSO', 'TSO']) // Market participant analytics
  @Get('/market-data')
  getMarketData(@Req() req: any) {
    // User's company role automatically enforced
    return this.analyticsService.getMarketData(req.user.company);
  }
}
```

### Permission Checking

```typescript
// In a service method
async performAction(user: User, action: string) {
  const userRole = user.company.role.rl_name;

  switch (action) {
    case 'create_asset':
      if (userRole !== 'FSP') {
        throw new ForbiddenException('Only FSPs can create assets');
      }
      break;
    case 'validate_asset':
      if (!['DSO', 'OPERATOR'].includes(userRole)) {
        throw new ForbiddenException('Insufficient permissions');
      }
      break;
  }
}
```

## Future Enhancements

### Advanced RBAC Features

- **Fine-grained Permissions**: Granular permission system beyond roles
- **Role Hierarchies**: Inheritance between role types
- **Temporary Roles**: Time-limited role assignments
- **Role Delegation**: Temporary permission delegation

### Enhanced Security

- **Multi-factor Authentication**: Role-based MFA requirements
- **Audit Logging**: Comprehensive role change logging
- **Permission Analytics**: Monitor role usage patterns
- **Dynamic Permissions**: Context-aware permission adjustment

### Integration Improvements

- **External Identity**: Integration with corporate identity providers
- **API Keys**: Role-based API key management
- **Cross-platform Roles**: Integration with other energy platforms
- **Regulatory Compliance**: Enhanced compliance features for energy markets
