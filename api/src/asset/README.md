# Asset Module

## Overview

The Asset module manages physical and virtual energy assets within the HedgeIoT platform, including their organization into portfolios for trading purposes. This module handles asset registration, lifecycle management, portfolio organization, and integration with trading nodes.

## Purpose

- Manage energy generation and consumption assets
- Organize assets into trading portfolios
- Handle asset lifecycle and status management
- Support flexible service provider (FSP) asset management
- Enable asset assignment to trading nodes and companies

## Key Components

### Controllers

#### `AssetController`

Manages individual asset operations and lifecycle.

##### Endpoints:

- `GET /asset/list` - Get all assets with optional status filtering
- `GET /asset/:id` - Get specific asset by ID
- `GET /asset/company/:id` - Get assets for a specific company
- `POST /asset/company/:id` - Create new asset for a company
- `PATCH /asset/:id` - Update asset details
- `PATCH /asset/:id/status` - Update asset status and validation flags
- `DELETE /asset/:id` - Delete an asset

#### `PortfolioController`

Manages portfolio operations and asset assignments.

##### Endpoints:

- `GET /portfolio/list` - Get all portfolios
- `GET /portfolio/company/:id` - Get portfolios for a company
- `GET /portfolio/:id` - Get specific portfolio
- `POST /portfolio` - Create new portfolio
- `PATCH /portfolio/:id` - Update portfolio details
- `DELETE /portfolio/:id` - Delete portfolio
- `POST /portfolio/:id/assets/assign` - Assign assets to portfolio
- `POST /portfolio/:id/assets/unassign` - Remove assets from portfolio

### Services

#### `AssetService`

Contains business logic for asset management.

##### Key Methods:

- `list(status?)` - Retrieve assets with optional status filtering
- `getByAssetId(id)` - Get single asset details
- `listCompanysAsset(companyId, status?)` - Company-specific asset listing
- `createCompanyAsset(companyId, data)` - Create new asset
- `updateAsset(id, data)` - Update asset information
- `updateAssetStatus(id, statusData)` - Manage asset validation and approval
- `deleteAsset(id)` - Remove asset from system

#### `PortfolioService`

Contains business logic for portfolio management.

##### Key Methods:

- `list()` - Retrieve all portfolios
- `listCompanysPortfolios(companyId)` - Company-specific portfolios
- `getByPortfolioId(id)` - Get single portfolio details
- `createPortfolio(data)` - Create new portfolio
- `deletePortfolio(id)` - Remove portfolio
- `assignAssetToPortfolio(portfolioId, assetIds)` - Assign assets
- `removeAssetFromPortfolio(portfolioId, assetIds)` - Unassign assets

### Entities

#### `Asset`

Represents an energy asset in the system.

##### Key Fields:

- `ast_id` - Primary key
- `ast_metering_point_id` - Unique metering identifier
- `ast_name` - Asset name (visible to FSP)
- `ast_status` - Current status (ACTIVE, PENDING, REJECTED, INACTIVE)
- `ast_capacity` - Asset capacity in appropriate units
- `ast_type` - Type (GENERATION, CONSUMPTION, BOTH)
- `ast_activation_test` - DSO validation flag
- `ast_telemetered` - Remote monitoring capability
- `ast_submetered` - Sub-metering capability
- `ast_test` - Test asset flag

##### Relationships:

- Many-to-One with `Node` (trading location)
- Many-to-One with `Portfolio` (organizational unit)
- Many-to-One with `Company` (owner)

##### Asset Statuses:

- **ACTIVE**: Asset is approved and operational
- **PENDING**: Asset awaiting approval
- **REJECTED**: Asset rejected by DSO
- **INACTIVE**: Asset temporarily disabled

##### Asset Types:

- **GENERATION**: Energy production asset
- **CONSUMPTION**: Energy consumption asset
- **BOTH**: Bidirectional asset (storage, flexible load)

#### `Portfolio`

Represents a collection of assets for trading purposes.

##### Key Fields:

- `prtf_id` - Primary key
- `prtf_name` - Portfolio name

##### Relationships:

- One-to-Many with `Asset` (contained assets)
- Many-to-One with `Company` (owner)
- Many-to-One with `Node` (trading location)

##### Business Rules:

- All assets in a portfolio must be in the same trading node
- One asset can belong to only one portfolio
- Portfolios are owned by companies

### DTOs

#### `CreateAssetDto`

Data transfer object for asset creation.

##### Required Fields:

- `ast_metering_point_id` - Unique meter ID
- `ast_type` - Asset type (GENERATION/CONSUMPTION/BOTH)
- `nd_id` - Trading node ID

##### Optional Fields:

- `ast_name` - Asset name
- `ast_status` - Initial status
- `ast_capacity` - Asset capacity
- Various validation flags

#### `UpdateAssetDto`

Partial update DTO extending CreateAssetDto.

#### `UpdateAssetStatusDto`

Specialized DTO for asset status management.

##### Fields:

- `accept` - Approve asset
- `reject` - Reject asset
- DSO validation flags (activation_test, telemetered, submetered, test)

#### `CreatePortfolioDto`

Data transfer object for portfolio creation.

## Business Logic

### Asset Lifecycle

1. **Registration**: Asset created with PENDING status
2. **Validation**: DSO reviews and sets validation flags
3. **Approval/Rejection**: Status changed to ACTIVE or REJECTED
4. **Operation**: Asset participates in trading
5. **Deactivation**: Status changed to INACTIVE or asset deleted

### Portfolio Management

- **Creation**: Portfolio created for specific node and company
- **Asset Assignment**: Assets added to portfolio (same node restriction)
- **Trading**: Portfolio used as unit for order submission
- **Modification**: Assets can be reassigned between portfolios
- **Deletion**: Portfolio deleted (assets remain with NULL portfolio)

### Node Constraints

- Assets must be assigned to specific trading nodes
- Portfolio assets must all belong to the same node
- Node determines trading location and market participation

## API Documentation

### Asset Management

```typescript
// Create asset
POST /asset/company/123
{
  "ast_metering_point_id": "MP001",
  "ast_type": "GENERATION",
  "ast_capacity": 100,
  "nd_id": 456
}

// Update asset status
PATCH /asset/123/status
{
  "accept": true,
  "ast_activation_test": true,
  "ast_telemetered": true
}
```

### Portfolio Management

```typescript
// Create portfolio
POST /portfolio
{
  "prtf_name": "Solar Farm Portfolio",
  "prtf_company_id": 123,
  "prtf_node_id": 456
}

// Assign assets
POST /portfolio/789/assets/assign
[123, 124, 125]
```

## Dependencies

- **TypeORM**: Database operations and relationships
- **Class Validator**: DTO validation
- **NestJS Common**: Framework components
- **Swagger**: API documentation
- **Notification Service**: Status change notifications

## Related Modules

- **Company Module**: Asset ownership and management
- **Node Module**: Trading location assignment
- **Orders Module**: Asset trading capabilities
- **Notifications Module**: Status change notifications
- **Roles Module**: Access control for asset operations

## Security Considerations

- Assets are owned by specific companies
- Role-based access control for asset operations
- Status validation prevents unauthorized trading
- Soft delete capabilities for audit trails

## Performance Considerations

- Indexed foreign key relationships
- Efficient querying with status filters
- Lazy loading for large asset collections
- Optimized portfolio-asset assignment operations

## Usage Examples

```typescript
// List active assets for a company
const assets = await assetService.listCompanysAsset(companyId, 'ACTIVE');

// Create and approve asset
const asset = await assetService.createCompanyAsset(companyId, assetData);
await assetService.updateAssetStatus(asset.ast_id, { accept: true });

// Create portfolio and assign assets
const portfolio = await portfolioService.createPortfolio(portfolioData);
await portfolioService.assignAssetToPortfolio(portfolio.prtf_id, assetIds);
```
