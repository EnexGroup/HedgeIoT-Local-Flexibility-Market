# Aggregated Curves Module

## Overview

The Aggregated Curves module is responsible for aggregating individual orders into curves for each Market Time Unit (MTU) and trading node. This module creates buy and sell curves that represent the cumulative demand and supply at different price levels for each trading node within a specific time period.

## Purpose

- Aggregate individual orders into price-quantity curves per trading node
- Generate buy and sell curves for market clearing purposes
- Support market analysis and visualization
- Provide data for the linear programming solver

## Key Components

### Controller: `AggregatedCurvesController`

Handles HTTP requests for aggregated curve operations.

#### Endpoints:

- `GET /aggregated-curves/mtu/:mtu_id` - Retrieve aggregated curves for a specific MTU
- `POST /aggregated-curves/mtu/:mtu_id` - Create aggregated curves for a specific MTU

### Service: `AggregatedCurvesService`

Contains the business logic for aggregating orders into curves.

#### Key Methods:

- `getAggregatedCurvesByMtu(mtu_id)` - Retrieves and formats aggregated curve data
- `createAggregatetedCurveForMtus(mtu_id)` - Creates aggregated curves from orders
- `_createCurve(orders, mtu, node)` - Private method to process orders into curve points

### Entity: `AggregatedCurvePoint`

Represents a single point on an aggregated curve.

#### Key Fields:

- `agcp_id` - Primary key
- `agcp_price` - Price level
- `agcp_quantity` - Cumulative quantity at this price level
- `agcp_differential_quantity` - Additional quantity added at this price point
- `agcp_direction` - Direction (BUY/SELL)
- `agcp_clearing_price` - Price determined after market clearing (nullable)
- `agcp_clearing_quantity` - Quantity cleared at clearing price (nullable)

#### Relationships:

- Many-to-One with `MTUEntity` (Market Time Unit)
- Many-to-One with `Node` (Trading Node)
- Many-to-One with `Order` (Source Order)

## Business Logic

### Curve Creation Process

1. **Validation**: Checks if the trading window for the MTU has closed
2. **Order Collection**: Gathers all orders for each node within the MTU
3. **Order Separation**: Separates orders by direction (BUY/SELL)
4. **Curve Generation**: Creates aggregated curve points with cumulative quantities
5. **Price Sorting**:
   - Buy orders: Sorted by price descending (highest price first)
   - Sell orders: Sorted by price ascending (lowest price first)

### Data Formatting

The service provides data in a structured format for frontend consumption:

```typescript
{
  node: Node,
  buy: AggregatedCurvePoint[],
  sell: AggregatedCurvePoint[]
}
```

## API Documentation

### Get Aggregated Curves

```http
GET /aggregated-curves/mtu/:mtu_id
```

**Parameters:**

- `mtu_id` (number): The Market Time Unit ID

**Response:** Array of objects containing node information and associated buy/sell curves

**Status Codes:**

- `200`: Success
- `404`: MTU not found

### Create Aggregated Curves

```http
POST /aggregated-curves/mtu/:mtu_id
```

**Parameters:**

- `mtu_id` (number): The Market Time Unit ID

**Response:** Success confirmation

**Status Codes:**

- `201`: Curves successfully created
- `400`: Bad request (trading window not closed, etc.)
- `404`: MTU not found

## Dependencies

- **TypeORM**: Database operations
- **NestJS Common**: Framework decorators and exceptions
- **Swagger**: API documentation

## Related Modules

- **Orders Module**: Source of order data
- **Node Module**: Trading node information
- **Timeframes Module**: MTU and trading window management
- **LP Solver Module**: Consumes aggregated curves for optimization

## Usage Example

```typescript
// Get aggregated curves for MTU 123
const curves = await aggregatedCurvesService.getAggregatedCurvesByMtu(123);

// Create new aggregated curves for MTU 456
await aggregatedCurvesService.createAggregatetedCurveForMtus(456);
```

## Notes

- Aggregated curves can only be created after the trading window for an MTU has closed
- The module handles both buy and sell orders with appropriate price sorting
- Curve points include both differential and cumulative quantities for flexibility
- The clearing price and quantity fields are populated after market solving
