# Company Module

## Overview

The Company module manages company entities within the HedgeIoT platform, including company registration, status management, and relationships with users, assets, and portfolios. This module serves as a core organizational unit for the energy trading system.

## Purpose

- Manage company entities and their lifecycle
- Handle company registration and approval processes
- Organize users, assets, and portfolios under company structures
- Support role-based company categorization
- Enable company status management and approval workflows

## Key Components

### Controller: `CompanyController`

Handles HTTP requests for company management operations.

#### Endpoints:

- `GET /company/list` - Get all companies
- `GET /company/:id` - Get specific company by ID
- `POST /company` - Create new company
- `PATCH /company/:id` - Update company details
- `DELETE /company/:id` - Delete company
- `PATCH /company/:id/change-status` - Change company status

### Service: `CompanyService`

Contains business logic for company management.

#### Key Methods:

- `list()` - Retrieve all companies
- `findById(id)` - Get company by ID with relationships
- `create(data)` - Create new company
- `update(id, data)` - Update company information
- `delete(id)` - Remove company from system
- `changeStatus(id, statusData)` - Manage company approval status

### Entity: `Company`

Represents a company in the trading platform.

#### Key Fields:

- `cmp_id` - Primary key
- `cmp_name` - Company name
- `cmp_address` - Physical address
- `cmp_phone` - Contact phone number
- `cmp_vat` - Unique VAT identifier
- `cmp_status` - Current status (ACTIVE, PENDING, INACTIVE)

#### Relationships:

- One-to-Many with `User` (company employees/representatives)
- One-to-Many with `Asset` (owned energy assets)
- One-to-Many with `Portfolio` (asset portfolios)
- One-to-Many with `SettlementResults` (trading settlement outcomes)
- Many-to-One with `Roles` (company role/type)

#### Company Statuses:

- **ACTIVE**: Company is approved and can participate in trading
- **PENDING**: Company awaiting approval from system administrators
- **INACTIVE**: Company temporarily disabled or suspended

## Business Logic

### Company Lifecycle

1. **Registration**: Company created with PENDING status during user registration
2. **Validation**: System administrators review company information
3. **Approval**: Status changed to ACTIVE or remains PENDING/INACTIVE
4. **Operation**: Company can manage assets, portfolios, and trading activities
5. **Suspension**: Status can be changed to INACTIVE if needed

### Company Roles

Companies are categorized by roles that define their function:

- **FSP (Flexibility Service Provider)**: Manages flexible energy assets
- **DSO (Distribution System Operator)**: Manages grid infrastructure
- **Aggregator**: Aggregates multiple smaller assets
- **Producer**: Energy generation companies
- **Consumer**: Large energy consumers

### Organizational Structure

- **Company** → **Users**: Company employees and representatives
- **Company** → **Assets**: Energy generation/consumption assets
- **Company** → **Portfolios**: Organized asset collections for trading
- **Company** → **Settlement Results**: Trading outcomes and payments

### VAT Number Management

- Unique identifier across the platform
- Used for legal and financial identification
- Required for company registration
- Enforced uniqueness at database level

## DTOs (Data Transfer Objects)

### `CreateCompanyDto`

Company creation data validation.

```typescript
{
  cmp_name: string;          // Required company name
  cmp_address?: string;      // Optional address
  cmp_phone?: string;        // Optional phone
  cmp_vat: string;          // Required unique VAT number
  role: RolesEnum;          // Required company role
}
```

### `UpdateCompanyDto`

Partial update DTO for company modifications.

- Extends `CreateCompanyDto` with all fields optional
- Does not allow role updates (business rule)

### `changeStatusDto`

Company status management.

```typescript
{
  accept?: boolean;    // Approve company
  reject?: boolean;    // Reject/suspend company
  pending?: boolean;   // Set to pending status
}
```

## API Documentation

### Get All Companies

```http
GET /company/list

Response: Company[]
```

### Get Company by ID

```http
GET /company/123

Response: Company with relationships
```

### Create Company

```http
POST /company
Content-Type: application/json

{
  "cmp_name": "Energy Solutions Ltd",
  "cmp_address": "123 Power Street, Energy City",
  "cmp_phone": "+1234567890",
  "cmp_vat": "VAT123456789",
  "role": "FSP"
}
```

### Update Company

```http
PATCH /company/123
Content-Type: application/json

{
  "cmp_name": "Updated Energy Solutions Ltd",
  "cmp_phone": "+9876543210"
}
```

### Change Company Status

```http
PATCH /company/123/change-status
Content-Type: application/json

{
  "accept": true
}
```

## Database Schema

### Company Table

```sql
CREATE TABLE company (
  cmp_id SERIAL PRIMARY KEY,
  cmp_name VARCHAR,
  cmp_address VARCHAR,
  cmp_phone VARCHAR,
  cmp_vat VARCHAR UNIQUE NOT NULL,
  cmp_status VARCHAR DEFAULT 'PENDING',
  cmp_fk_rl_id INTEGER REFERENCES roles(rl_id),
  date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Relationships

- **Foreign Key**: `cmp_fk_rl_id` → `roles.rl_id`
- **Referenced By**: `users.usr_fk_cmp_id`, `assets.ast_fk_cmp_id`, etc.

## Business Rules

### Registration Rules

- VAT number must be unique across all companies
- Company name is required
- Default status is PENDING upon creation
- Role must be assigned during creation

### Status Management Rules

- Only administrators can change company status
- ACTIVE companies can participate in trading
- PENDING companies have limited functionality
- INACTIVE companies cannot trade but data is preserved

### Deletion Rules

- Company deletion cascades to related users and assets
- Soft delete may be preferred for audit purposes
- Settlement results are preserved for compliance

## Dependencies

- **TypeORM**: Database operations and relationships
- **Class Validator**: DTO validation
- **NestJS Common**: Framework components
- **Swagger**: API documentation

## Related Modules

- **Auth Module**: Company creation during user registration
- **Users Module**: Company employees and representatives
- **Asset Module**: Company-owned energy assets
- **Roles Module**: Company role definitions
- **Settlement Module**: Trading results and payments

## Security Considerations

- Company data access restricted by authentication
- Role-based access control for company operations
- VAT number uniqueness prevents duplicate registrations
- Status controls limit unauthorized trading

## Error Handling

- **400 Bad Request**: Invalid company data or duplicate VAT
- **401 Unauthorized**: Missing or invalid authentication
- **404 Not Found**: Company ID does not exist
- **409 Conflict**: VAT number already exists

## Performance Considerations

- Indexed VAT number for quick lookup
- Lazy loading for related entities
- Efficient status filtering for active companies
- Cached company role information

## Usage Examples

### Company Registration Flow

```typescript
// During user registration
const company = await companyService.create({
  cmp_name: 'New Energy Corp',
  cmp_vat: 'VAT987654321',
  role: 'FSP',
});

// Admin approval
await companyService.changeStatus(company.cmp_id, { accept: true });
```

### Company Data Retrieval

```typescript
// Get company with all relationships
const company = await companyService.findById(companyId);
console.log(company.assets.length); // Number of assets
console.log(company.users.length); // Number of users

// List all active companies
const companies = await companyService.list();
const active = companies.filter((c) => c.cmp_status === 'ACTIVE');
```

### Company Management

```typescript
// Update company information
await companyService.update(companyId, {
  cmp_address: 'New Address',
  cmp_phone: 'New Phone',
});

// Suspend company
await companyService.changeStatus(companyId, { reject: true });
```

## Compliance and Audit

- All company changes are timestamped
- VAT numbers provide legal traceability
- Status changes create audit trail
- Settlement results maintain financial records

## Future Enhancements

- Document upload for company verification
- Multi-level approval workflows
- Company hierarchy support
- Enhanced compliance reporting
- Integration with external business registries
