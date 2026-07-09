# Seeding Module

## Overview

The Seeding module provides comprehensive database initialization and test data generation for the energy trading platform. It implements a systematic approach to populate the database with realistic test data across all entities, enabling development, testing, and demonstration of the complete trading ecosystem functionality.

## Key Features

- **Complete Database Initialization**: Populates all core entities with interconnected test data
- **Realistic Trading Scenarios**: Creates meaningful relationships between users, companies, assets, and market data
- **Hierarchical Data Creation**: Follows proper entity dependency order for referential integrity
- **Multi-Role Support**: Creates companies and users for all energy market participant roles
- **Time-Based Data**: Generates MTUs and trading windows across configurable date ranges
- **Market Data Generation**: Creates orders and aggregated curves for closed trading periods

## Architecture

### Seeder Structure

**MainSeeder (`main.seeder.ts`)**

- Primary seeder class implementing `typeorm-extension.Seeder` interface
- Orchestrates sequential data creation across all modules
- Implements comprehensive error handling and logging
- Supports both full database initialization and incremental seeding

**Seed Runner (`seed.ts`)**

- Database connection and seeder execution configuration
- TypeORM datasource initialization with seeding options
- Database synchronization and cleanup capabilities
- Process lifecycle management for standalone execution

### Data Creation Flow

**Sequential Seeding Process:**

1. **Roles Creation** - Energy market participant roles (FSP, DSO, TSO, etc.)
2. **Users and Companies** - Organizations and user accounts for each role
3. **Assets and Nodes** - Grid infrastructure and energy assets
4. **MTUs and Trading Windows** - Time-based market structures
5. **Orders Creation** - Trading orders for active market periods (optional)
6. **Aggregated Curves** - Market curves for closed trading periods (optional)

## Core Components

### 1. Roles Seeding

#### `createRoles(dataSource: DataSource): Promise<void>`

**Description**: Creates all energy market participant roles
**Process**:

```typescript
for (const role of Object.values(RolesEnum)) {
  await rolesRepository.save({
    rl_name: role,
    rl_description: role,
  });
}
```

**Created Roles**:

- **FSP** (Flexibility Service Provider) - Asset owners and traders
- **DSO** (Distribution System Operator) - Local grid operators
- **TSO** (Transmission System Operator) - High-voltage grid operators
- **ADMIN** - Platform administrators
- **OBSERVER** - Read-only market participants

### 2. Users and Companies Seeding

#### `createUsersAndCompanies(dataSource: DataSource): Promise<void>`

**Description**: Creates one company and user for each role
**User Credentials**:

- Default password: `Test1234!` (bcrypt hashed)
- Email pattern: `{role}@company.com` (e.g., `fsp@company.com` , `operator@company.com`)
- All users active by default

**Company Configuration**:

```typescript
const company = {
  cmp_name: `${role.rl_name} Company`,
  cmp_role: role,
  cmp_vat: `${role.rl_name} 1235543`,
  cmp_status: CompanyStatusEnum.ACTIVE,
};
```

### 3. Assets and Nodes Seeding

#### `createAssetsNodes(dataSource: DataSource): Promise<void>`

**Description**: Creates grid nodes, portfolios, and energy assets with realistic configurations

**Node Creation**:

```typescript
const nodes = [
  { nd_name: 'Node 1', nd_unique_identifier: 'nd_1' },
  { nd_name: 'Node 2', nd_unique_identifier: 'nd_2' },
  { nd_name: 'Node 3', nd_unique_identifier: 'nd_3' },
  { nd_name: 'Node 4', nd_unique_identifier: 'nd_4' },
];
```

**Asset Variety Per Node**:

- **Individual Assets**: Various status and type combinations
- **Portfolio Assets**: Grouped assets for FSP companies
- **Asset Types**: GENERATION, CONSUMPTION, BOTH
- **Asset Status**: ACCEPTED, PENDING, REJECTED
- **Capacity**: 1000 kW standard capacity

**Portfolio Structure**:

- 2 portfolios per node (Portfolio A & B)
- 3 assets per portfolio
- All portfolios assigned to FSP companies
- Node-portfolio relationships for geographical organization

### 4. MTUs and Trading Windows Seeding

#### `createMTUsAndTradingWindows(dataSource: DataSource): Promise<void>`

**Description**: Creates Market Time Units and corresponding Trading Windows

**Time Configuration**:

```typescript
const daysBefore = 1; // Historical data
const daysAfter = 3; // Future trading periods
```

**MTU Generation**:

- **96 MTUs per day** (15-minute intervals)
- **24-hour coverage** from 00:00 to 23:59
- **Multi-day range** configurable for testing scenarios

**Trading Window Rules**:

- **Trading Window Start**: 15:00 previous day
- **Trading Window End**: 1 hour before MTU start
- **Gate Closure**: Automatic window closure enforcement

**Example MTU/Trading Window Pair**:

```typescript
// For MTU: 2024-12-25 14:30-14:45
const tradingWindow = {
  twd_from: '2024-12-24 15:00:00', // Previous day 15:00
  twd_to: '2024-12-25 13:30:00', // 1 hour before MTU
  twd_fk_mtu_id: mtu,
};
```

### 5. Orders Seeding (Optional)

#### `createOrders(dataSource: DataSource): Promise<void>`

**Description**: Generates realistic trading orders for open trading windows

**Order Generation Strategy**:

- **75% portfolio participation** - Random selection for market realism
- **Balanced buy/sell distribution** - 50/50 random direction assignment
- **Variable price-quantity pairs** - 1-7 pairs per order with realistic pricing
- **Price sorting**:
  - Buy orders: Descending price (highest willingness to pay first)
  - Sell orders: Ascending price (lowest ask price first)

**Price and Quantity Ranges**:

```typescript
const price_quantity_pairs = Array.from(
  { length: Math.floor(Math.random() * 7) + 1 },
  () => ({
    price: Math.floor(Math.random() * 1001) - 500, // -500 to +500
    quantity: Math.floor(Math.random() * 5001) / 2500, // 0 to 2.0 MW
  }),
);
```

### 6. Aggregated Curves Seeding (Optional)

#### `createAggregatedCurves(dataSource: DataSource): Promise<void>`

**Description**: Creates market clearing curves for closed trading windows

**Curve Generation Process**:

1. **Identify closed MTUs** - Trading windows with `twd_to < now`
2. **Node-based aggregation** - Separate curves per grid node
3. **Direction-based sorting** - Buy (descending price) / Sell (ascending price)
4. **Cumulative quantity calculation** - Running totals for market curves

**Curve Point Structure**:

```typescript
const aggregatedCurvePoint = {
  agcp_price: priceQuantityPair.price,
  agcp_differential_quantity: priceQuantityPair.quantity,
  agcp_quantity: cumulativeQuantity,
  agcp_order: sourceOrder,
  agcp_mtu: mtu,
  agcp_node: node,
  agcp_direction: OrderDirectionEnum.BUY | OrderDirectionEnum.SELL,
};
```

## Configuration and Usage

### Environment Setup

**Database Configuration**: Uses existing `dbConfig` from database module
**Seeding Options**: Configurable through TypeORM extension options

### Running the Seeder

**Standalone Execution**:

```bash
# Navigate to seeding directory
cd api/src/seeding

# Execute seeder
npm run seed
# or
npx ts-node seed.ts
```

**Programmatic Execution**:

```typescript
import { runSeeders } from 'typeorm-extension';
import { MainSeeder } from './main.seeder';

const datasource = new DataSource({
  ...dbConfig,
  seeds: [MainSeeder],
});

await datasource.initialize();
await datasource.synchronize(true); // Drop and recreate tables
await runSeeders(datasource);
```

### Seeding Modes

**Full Database Reset**:

```typescript
await datasource.synchronize(true); // Drops existing data
await runSeeders(datasource);
```

**Incremental Seeding**:

```typescript
// Disable synchronize for data preservation
await runSeeders(datasource);
```

## Data Relationships and Dependencies

### Entity Dependency Chain

**Level 1: Foundation**

- Roles → Independent entity

**Level 2: Organizations**

- Companies → Depends on Roles
- Users → Depends on Companies
- UserCredentials → Depends on Users

**Level 3: Infrastructure**

- Nodes → Independent entity
- Portfolios → Depends on Nodes, Companies

**Level 4: Assets**

- Assets → Depends on Nodes, Companies, Portfolios

**Level 5: Market Structure**

- MTUs → Independent time-based entity
- TradingWindows → Depends on MTUs

**Level 6: Market Data**

- Orders → Depends on MTUs, Companies, Portfolios, Nodes
- AggregatedCurves → Depends on Orders, MTUs, Nodes

### Referential Integrity

**Foreign Key Relationships**:

- User ↔ Company (many-to-one)
- User ↔ UserCredentials (one-to-one)
- Asset ↔ Node (many-to-one)
- Asset ↔ Portfolio (many-to-one)
- Order ↔ MTU, Company, Portfolio, Node (many-to-one each)
- AggregatedCurvePoint ↔ Order, MTU, Node (many-to-one each)

## Test Data Characteristics

### Realistic Market Scenarios

**Multi-Role Environment**:

- Complete energy market ecosystem representation
- Role-based company and user segregation
- Proper permission and access patterns

**Geographical Distribution**:

- 4-node grid topology
- Distributed asset ownership across nodes
- Portfolio-based asset grouping

**Temporal Market Structure**:

- Historical and future trading periods
- Proper gate closure timing
- Realistic trading window durations

**Market Dynamics**:

- Variable order participation rates (75%)
- Balanced buy/sell order distribution
- Realistic price and quantity ranges
- Merit order sorting for market curves

### Data Volume Estimation

**Per Day Seeded**:

- 96 MTUs (15-minute intervals)
- 96 Trading Windows
- ~300 Orders (assuming 75% participation)
- ~1,500 Price-Quantity Pairs
- ~3,000 Aggregated Curve Points

**Total for 4-Day Range**:

- 384 MTUs and Trading Windows
- ~1,200 Orders
- ~6,000 Price-Quantity Pairs
- ~12,000 Aggregated Curve Points

## Error Handling and Logging

### Comprehensive Logging

**Seeding Progress Tracking**:

```typescript
this.logger.log('\n\n----- Seeding Start -----');
this.logger.log('\n\n1.Creating roles...');
this.logger.log('\n\n2.Creating users and companies...');
// ... detailed step-by-step logging
this.logger.log('----- Seeding End -----\n\n');
```

**Error Isolation**:

- Try-catch blocks around each seeding phase
- Detailed error logging with context
- Continuation after non-critical failures
- Process termination on critical errors

### Data Validation

**Entity Validation**:

- Unique constraint handling
- Required field validation
- Relationship integrity verification
- Data type and range validation

## Performance Considerations

### Optimization Strategies

**Batch Operations**:

```typescript
// Bulk creation instead of individual saves
await repository.save(entities);
```

**Transaction Management**:

- Implicit transactions for data consistency
- Rollback capability for failed operations
- Connection pooling for concurrent operations

**Memory Management**:

- Streaming for large dataset generation
- Garbage collection optimization
- Connection cleanup after completion

### Scalability Considerations

**Configurable Data Volume**:

```typescript
const daysBefore = 1; // Adjustable historical data
const daysAfter = 3; // Adjustable future data
```

**Selective Seeding**:

- Optional order and curve generation
- Modular seeding functions
- Conditional execution based on requirements

## Development and Testing

### Development Workflow

**Database Reset and Seed**:

```bash
# Complete database reset with fresh test data
npm run db:reset && npm run seed
```

**Partial Seeding**:

```typescript
// Comment out unnecessary seeding phases
// await this.createOrders(dataSource);
// await this.createAggregatedCurves(dataSource);
```

### Testing Integration

**Unit Testing**:

- Individual seeding function testing
- Mock repository testing
- Data validation testing

**Integration Testing**:

- Full seeding workflow testing
- Database constraint validation
- Performance benchmarking

**E2E Testing**:

- Complete application testing with seeded data
- API endpoint testing with realistic data
- User workflow testing with multiple roles

## Security Considerations

### Test Data Security

**Password Security**:

- bcrypt hashing for all test passwords
- Consistent salt rounds (10) for performance
- Secure test credentials for development

**Data Isolation**:

- Test data clearly marked as non-production
- Development environment constraints
- Automated cleanup capabilities

### Production Safety

**Environment Validation**:

```typescript
if (process.env.NODE_ENV === 'production') {
  throw new Error('Seeding disabled in production environment');
}
```

**Data Protection**:

- No real user data in seeding
- Fictional company information
- Test-only email addresses and credentials

## Future Enhancements

### Planned Features

**Advanced Seeding Options**:

- Configuration-driven data volume
- Custom scenario generation
- Performance profiling and optimization
- Incremental data updates

**Enhanced Realism**:

- Time-zone aware trading schedules
- Seasonal demand patterns
- Weather-influenced generation data
- Regulatory compliance scenarios

**Integration Enhancements**:

- External data source integration
- Real market data import capabilities
- Automated data refresh scheduling
- Multi-environment seeding support

## Usage Examples

### Basic Full Seeding

```typescript
// Full database initialization
const seeder = new MainSeeder();
await seeder.run(dataSource, factoryManager);
```

### Custom Date Range Seeding

```typescript
// Modify date range in createMTUsAndTradingWindows
const daysBefore = 7; // One week historical
const daysAfter = 14; // Two weeks future
```

### Role-Specific Seeding

```typescript
// Seed only specific roles
const targetRoles = [RolesEnum.FSP, RolesEnum.DSO];
for (const role of targetRoles) {
  // Create companies and users for selected roles only
}
```

### Market Simulation Setup

```typescript
// Create market scenario with orders and curves
await seeder.createRoles(dataSource);
await seeder.createUsersAndCompanies(dataSource);
await seeder.createAssetsNodes(dataSource);
await seeder.createMTUsAndTradingWindows(dataSource);
await seeder.createOrders(dataSource); // Market orders
await seeder.createAggregatedCurves(dataSource); // Market clearing
```

## Dependencies

### External Dependencies

- `typeorm-extension`: Seeding framework and utilities
- `bcryptjs`: Password hashing for user credentials
- `typeorm`: Database ORM and repository management

### Internal Dependencies

- All entity modules: Users, Companies, Assets, Orders, etc.
- Database configuration module
- Logging utilities from NestJS

## Development Notes

### Maintenance Guidelines

- Update seeding data when entity schemas change
- Maintain realistic relationships and constraints
- Monitor seeding performance and optimize as needed
- Document any custom scenarios or special configurations

### Troubleshooting

- Check entity relationship definitions for seeding failures
- Verify database permissions and connection settings
- Monitor memory usage for large dataset generation
- Validate unique constraints and foreign key relationships

This seeding module provides a comprehensive foundation for development, testing, and demonstration of the energy trading platform, ensuring all components have realistic and interconnected test data for proper functionality validation.
