# Settlement Module

## Overview

The Settlement module handles the financial settlement process for energy trading activities in the HedgeIoT platform. It calculates daily financial obligations, processes payment settlements, generates settlement reports, and manages the final step of the energy trading lifecycle.

## Purpose

- Calculate financial settlements from cleared orders
- Process daily settlement calculations
- Generate settlement reports and statements
- Track payment obligations and receivables
- Provide settlement history and analytics
- Support automated settlement processing

## Key Components

### Controller: `SettlementController`

Handles HTTP requests for settlement-related operations.

#### Endpoints:

- `GET /settlement/calculate/daily` - Trigger daily settlement calculation
- `GET /settlement/results/company/:id` - Get company settlement results
- `GET /settlement/results/all` - Get all settlement results (admin)

### Service: `SettlementService`

Contains business logic for settlement calculations and processing.

#### Key Methods:

- `calculateDailySettlement()` - Process all settlements for previous day
- `getUsersSettlementResults(companyId)` - Get company-specific settlement history
- `getCompanyOrdersAndSettlement(companyId, date)` - Get detailed settlement breakdown
- `getAllSettlementResults()` - Retrieve all settlement results (admin function)
- `_calculateCompanySettlement(company, orders)` - Calculate settlement for specific company

### Tasks: `SettlementTaskService`

Automated scheduling service for settlement processing.

#### Scheduled Tasks:

- **Daily Settlement**: Runs at 00:03 AM daily to process previous day's settlements

### Entity: `SettlementResults`

Represents daily settlement results for a company.

#### Key Fields:

- `stlrs_id` - Primary key
- `stlrs_reference_day` - Trading day for which settlement applies
- `stlrs_quantity_buy` - Total quantity bought during the day
- `stlrs_quantity_sell` - Total quantity sold during the day
- `stlrs_total_daily_amount` - Net financial position (positive = receivable, negative = payable)

#### Relationships:

- Many-to-One with `Company` (company for which settlement is calculated)

## Settlement Process

### Daily Settlement Workflow

1. **Trigger**: Automated at 00:03 AM daily
2. **Data Collection**: Gather all cleared orders from previous day
3. **Company Grouping**: Group orders by company
4. **Calculation**: Calculate net positions and amounts for each company
5. **Persistence**: Store settlement results in database
6. **Notification**: Send settlement completion notification to all users

### Financial Calculation Logic

#### Net Position Calculation

```typescript
For each company on settlement day:
  total_buy_quantity = Σ(cleared_buy_orders.quantity)
  total_sell_quantity = Σ(cleared_sell_orders.quantity)

  total_buy_amount = Σ(cleared_buy_orders.quantity × clearing_price)
  total_sell_amount = Σ(cleared_sell_orders.quantity × clearing_price)

  net_daily_amount = total_sell_amount - total_buy_amount
```

#### Settlement Amount Interpretation

- **Positive Amount**: Company receives payment (net seller)
- **Negative Amount**: Company pays amount (net buyer)
- **Zero Amount**: Company is financially neutral for the day

### Settlement Categories

#### Market Participants

1. **FSP (Flexibility Service Provider)**

   - Settles based on asset flexibility provision
   - Receives payment for providing upward flexibility (reducing consumption/increasing generation)
   - Pays for consuming downward flexibility (increasing consumption/reducing generation)

2. **DSO (Distribution System Operator)**

   - Settles based on grid balancing needs
   - Pays for purchasing flexibility services
   - Receives payment when providing system services

3. **Aggregators**
   - Settle aggregate positions across multiple assets
   - Complex settlement calculations across portfolios

## API Documentation

### Calculate Daily Settlement

```http
GET /settlement/calculate/daily

Response: {
  "settlement_date": "2023-01-01",
  "companies_processed": 15,
  "total_volume": 12500.5,
  "total_value": 625000.75
}
```

### Get Company Settlement Results

```http
GET /settlement/results/company/123?date=2023-01-01

Query Parameters:
- date: Specific date filter (optional)

Response: [
  {
    "stlrs_id": 1,
    "stlrs_reference_day": "2023-01-01T00:00:00Z",
    "stlrs_quantity_buy": 150.0,
    "stlrs_quantity_sell": 200.0,
    "stlrs_total_daily_amount": 2500.75,
    "company": {
      "cmp_id": 123,
      "cmp_name": "Energy Corp Ltd"
    }
  }
]
```

### Get All Settlement Results (Admin)

```http
GET /settlement/results/all

Response: Array of all settlement results across companies
```

## Business Logic

### Settlement Timing

- **Processing Window**: Daily at 00:03 AM
- **Reference Day**: Previous calendar day (D-1)
- **Data Scope**: All cleared orders from MTUs within reference day
- **Settlement Day**: Current day when calculation runs

### Multi-Day Settlement History

- **Historical Range**: Up to 120 days of settlement history
- **Missing Days**: Days without trading activity show zero amounts
- **Data Completeness**: Ensures continuous settlement record

### Payment Flow

1. **Calculation**: Automated daily settlement calculation
2. **Validation**: Verify settlement accuracy and completeness
3. **Notification**: Alert market participants of settlement completion
4. **Payment Processing**: External payment system integration (future)
5. **Reconciliation**: Settlement verification and dispute resolution

## Data Structures

### Settlement Result Schema

```typescript
interface SettlementResult {
  stlrs_id: number;
  stlrs_reference_day: string; // Trading day
  stlrs_quantity_buy: number; // Total MW bought
  stlrs_quantity_sell: number; // Total MW sold
  stlrs_total_daily_amount: number; // Net €/day
  company: Company; // Associated company
  stlrs_date_created: string; // Settlement calculation time
}
```

### Company Settlement Interface

```typescript
interface CompanySettlement {
  company: Company;
  totalQuantityBuy: number; // Total purchases
  totalQuantitySell: number; // Total sales
  totalAmount: number; // Net financial position
}
```

## Database Schema

### Settlement Results Table

```sql
CREATE TABLE settlement_results (
  stlrs_id SERIAL PRIMARY KEY,
  stlrs_reference_day TIMESTAMP NOT NULL,
  stlrs_quantity_buy DECIMAL(10,2) DEFAULT 0,
  stlrs_quantity_sell DECIMAL(10,2) DEFAULT 0,
  stlrs_total_daily_amount DECIMAL(10,2) DEFAULT 0,
  stlrs_fk_cmp_id INTEGER REFERENCES company(cmp_id),
  date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for efficient querying
CREATE INDEX idx_settlement_company_date ON settlement_results(stlrs_fk_cmp_id, stlrs_reference_day);
```

## Integration Points

### Order Integration

- **Data Source**: Cleared orders from Orders module
- **Status Filter**: Only processes orders with status 'CLEARED'
- **Price Source**: Uses clearing prices from LP Solver results

### Notification Integration

```typescript
// Settlement completion notification
await notificationService.sendNotificationToAllUsers({
  event: NEvents.SETTLEMENT_FINISHED,
  message: 'Daily settlement calculation completed',
  type: NotificationTypeEnum.SYSTEM,
});
```

### Timeframe Integration

- **MTU Scope**: Processes all MTUs from reference day
- **Date Boundaries**: Handles timezone and day boundary correctly
- **Data Completeness**: Ensures all MTUs are included

## Error Handling

### Settlement Failures

- **Data Validation**: Verify order data completeness and consistency
- **Calculation Errors**: Handle numerical precision and overflow issues
- **Database Errors**: Graceful handling of persistence failures
- **Notification Errors**: Continue processing even if notifications fail

### Recovery Procedures

- **Reprocessing**: Ability to recalculate settlements for specific days
- **Manual Triggers**: Administrative settlement recalculation
- **Data Repair**: Fix corrupted or missing settlement data

## Performance Considerations

### Efficient Processing

- **Batch Operations**: Process multiple companies in single database transactions
- **Indexed Queries**: Optimize database queries with proper indexing
- **Memory Management**: Stream large datasets to avoid memory issues

### Scalability

- **Daily Volumes**: Designed to handle thousands of orders per day
- **Company Scale**: Supports hundreds of companies simultaneously
- **Historical Data**: Efficient storage and retrieval of settlement history

## Automated Scheduling

### Cron Job Configuration

```typescript
@Cron('3 0 * * *')  // Daily at 00:03 AM
async handleSettlementTask() {
  // Settlement processing logic
  await this.settlmentService.calculateDailySettlement();

  // Success notification
  await this.notificationService.sendNotificationToAllUsers({
    event: NEvents.SETTLEMENT_FINISHED,
    type: NotificationTypeEnum.SYSTEM
  });
}
```

### Timing Considerations

- **After Market Close**: Settlement runs after all MTUs for the day are closed
- **Before Business Hours**: Completed before market participants start new day
- **System Resources**: Scheduled during low-activity periods

## Dependencies

- **TypeORM**: Database operations and complex queries
- **NestJS Schedule**: Automated task scheduling
- **Orders Module**: Source of cleared order data
- **Company Module**: Company information for settlements
- **Notifications Module**: Settlement completion alerts

## Related Modules

- **Orders Module**: Provides cleared order data for calculations
- **Analytics Module**: Uses settlement data for financial reporting
- **Company Module**: Company information and relationships
- **Timeframes Module**: MTU scope and timing coordination
- **Notifications Module**: Settlement status communications

## Security and Compliance

### Financial Data Security

- **Access Control**: Restrict settlement data access to authorized users
- **Audit Trail**: Complete logging of all settlement calculations
- **Data Integrity**: Ensure settlement calculation accuracy and consistency

### Regulatory Compliance

- **Financial Records**: Maintain complete settlement records for audit
- **Dispute Resolution**: Support settlement verification and correction
- **Transparency**: Provide clear settlement breakdown and methodology

## Usage Examples

### Manual Settlement Trigger

```typescript
// Trigger settlement calculation
const result = await settlementService.calculateDailySettlement();
console.log(`Processed ${result.companies_processed} companies`);

// Get company settlement history
const companySettlements =
  await settlementService.getUsersSettlementResults(123);

// Get detailed settlement for specific date
const dailyDetail = await settlementService.getCompanyOrdersAndSettlement(
  123,
  '2023-01-01',
);
```

### Settlement Analysis

```typescript
// Analyze company settlement trends
const settlements = await settlementService.getUsersSettlementResults(123);
const totalReceivables = settlements
  .filter((s) => s.stlrs_total_daily_amount > 0)
  .reduce((sum, s) => sum + s.stlrs_total_daily_amount, 0);

const totalPayables = settlements
  .filter((s) => s.stlrs_total_daily_amount < 0)
  .reduce((sum, s) => sum + Math.abs(s.stlrs_total_daily_amount), 0);

console.log(`Total receivables: €${totalReceivables}`);
console.log(`Total payables: €${totalPayables}`);
```

## Future Enhancements

### Advanced Features

- **Real-time Settlement**: Continuous settlement calculation
- **Multi-Currency**: Support for different currency settlements
- **Payment Integration**: Direct integration with payment processors
- **Settlement Optimization**: Netting and optimization algorithms

### Financial Services

- **Credit Management**: Credit limits and risk assessment
- **Escrow Services**: Secure payment holding and release
- **Banking Integration**: Direct bank transfer capabilities
- **Invoice Generation**: Automated settlement invoice creation

### Analytics and Reporting

- **Settlement Dashboard**: Real-time settlement monitoring
- **Financial Analytics**: Settlement trend analysis
- **Reconciliation Tools**: Settlement verification and correction
- **Regulatory Reporting**: Automated compliance reporting
