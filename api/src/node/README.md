# Node Module

## Overview

The Node module manages trading locations and grid connection points within the energy trading platform. Nodes represent physical or logical connection points in the electrical grid where energy trading activities occur. This module serves as a crucial component for geographical and network organization of energy assets and trading portfolios.

## Key Features

- **Grid Connection Management**: Define and manage grid connection points
- **Asset Organization**: Associate energy assets with specific grid locations
- **Portfolio Mapping**: Link trading portfolios to grid nodes
- **Network Topology**: Support hierarchical organization of grid infrastructure

## Architecture

### Entity Structure

**Node Entity (`node.entity.ts`)**

```typescript
export class Node {
  @PrimaryGeneratedColumn()
  nd_id: number;

  @Column({ type: 'varchar', length: 255 })
  nd_unique_identifier: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nd_name: string;

  @OneToMany(() => Asset, (asset) => asset.ast_node_id)
  nd_assets: Asset[];

  @OneToMany(() => Portfolio, (portfolio) => portfolio.pt_node_id)
  nd_portfolios: Portfolio[];
}
```

**Key Relationships:**

- **Assets**: One node can have multiple assets (1:N)
- **Portfolios**: One node can have multiple portfolios (1:N)

### Data Transfer Objects

**CreateNodeDto**

- `nd_unique_identifier`: Unique identifier for the node (required)
- `nd_name`: Human-readable name for the node (optional)

**UpdateNodeDto**

- Extends CreateNodeDto with partial updates

## API Endpoints

### Authentication Required

All endpoints require valid JWT authentication.

### GET /nodes

**Description**: Retrieve all nodes with associated assets and portfolios
**Response**: Array of Node entities with relations
**Example Response**:

```json
[
  {
    "nd_id": 1,
    "nd_unique_identifier": "NODE_GR_001",
    "nd_name": "Athens Central Station",
    "nd_assets": [
      {
        "ast_id": 1,
        "ast_name": "Solar Farm Alpha",
        "ast_node_id": 1
      }
    ],
    "nd_portfolios": [
      {
        "pt_id": 1,
        "pt_name": "Green Energy Portfolio",
        "pt_node_id": 1
      }
    ]
  }
]
```

### GET /nodes/:id

**Description**: Retrieve specific node by ID with associated assets
**Parameters**:

- `id`: Node ID (number)
  **Response**: Single Node entity with assets
  **Example Response**:

```json
{
  "nd_id": 1,
  "nd_unique_identifier": "NODE_GR_001",
  "nd_name": "Athens Central Station",
  "nd_assets": [
    {
      "ast_id": 1,
      "ast_name": "Solar Farm Alpha",
      "ast_node_id": 1
    }
  ]
}
```

### POST /nodes

**Description**: Create a new grid node
**Request Body**: CreateNodeDto
**Example Request**:

```json
{
  "nd_unique_identifier": "NODE_GR_002",
  "nd_name": "Thessaloniki Distribution Hub"
}
```

**Response**: Created Node entity
**Example Response**:

```json
{
  "nd_id": 2,
  "nd_unique_identifier": "NODE_GR_002",
  "nd_name": "Thessaloniki Distribution Hub"
}
```

## Service Layer

### NodeService Methods

#### `list(): Promise<Node[]>`

- Retrieves all nodes with assets and portfolios relations
- Used for grid topology visualization and asset organization

#### `getById(nodeId: number): Promise<Node>`

- Retrieves specific node with associated assets
- Used for detailed node information and asset management

#### `create(node: CreateNodeDto): Promise<Node>`

- Creates new grid connection point
- Validates unique identifier requirements

## Business Logic

### Grid Network Organization

**Node Hierarchy**

- Nodes represent connection points in the electrical grid
- Can be physical substations, virtual trading hubs, or logical grouping points
- Support hierarchical organization of grid infrastructure

**Asset-Node Relationships**

- Energy assets are physically connected to specific grid nodes
- Node assignment affects trading capabilities and network constraints
- Critical for transmission and distribution cost calculations

**Portfolio-Node Relationships**

- Trading portfolios can be associated with specific nodes
- Enables location-based trading strategies
- Supports regional market participation

### Naming Conventions

**Node Identifiers**

- Format: `NODE_{COUNTRY}_{SEQUENCE}`
- Example: `NODE_GR_001` for first Greek node
- Must be globally unique within the platform

**Node Names**

- Human-readable descriptions of grid locations
- Can include substation names, city references, or facility descriptions
- Optional but recommended for operational clarity

## Integration Points

### Asset Module Integration

- Assets reference nodes through `ast_node_id` foreign key
- Node changes can affect asset trading capabilities
- Used in transmission cost calculations

### Portfolio Module Integration

- Portfolios can be localized to specific nodes
- Enables geographic distribution of trading strategies
- Supports regional compliance requirements

### Analytics Module Integration

- Node-level performance analytics
- Geographic distribution reports
- Network congestion analysis

## Security Considerations

### Access Control

- All endpoints require authentication
- Node information is sensitive for grid operations
- Create operations may require elevated permissions

### Data Validation

- Unique identifier validation prevents duplicates
- Input sanitization for node names
- Relationship integrity validation

## Performance Considerations

### Database Optimization

- Indexed unique identifiers for fast lookups
- Efficient relationship loading with proper joins
- Pagination support for large grid networks

### Caching Strategy

- Node information is relatively static
- Consider caching for frequently accessed nodes
- Cache invalidation on node updates

## Error Handling

### Common Error Scenarios

- Duplicate unique identifier creation
- Non-existent node ID requests
- Invalid node reference in assets/portfolios
- Network connectivity validation failures

### Error Responses

- 400: Invalid input data
- 404: Node not found
- 409: Duplicate unique identifier
- 500: Database connection issues

## Future Enhancements

### Planned Features

- Geographic coordinates for nodes
- Network topology visualization
- Transmission capacity modeling
- Regional market integration
- Load forecasting per node
- Grid stability monitoring

### Integration Roadmap

- GIS system integration
- Grid operator API connectivity
- Real-time monitoring systems
- Advanced network analysis tools

## Usage Examples

### Creating Regional Trading Hub

```typescript
// Create a new trading hub node
const newNode = await nodeService.create({
  nd_unique_identifier: 'NODE_GR_ATHENS_CENTRAL',
  nd_name: 'Athens Central Trading Hub',
});

// Associate assets with the node
// (handled in asset creation/update)
```

### Grid Topology Analysis

```typescript
// Get all nodes with their assets and portfolios
const networkTopology = await nodeService.list();

// Analyze asset distribution across nodes
const assetsByNode = networkTopology.map((node) => ({
  nodeId: node.nd_id,
  nodeName: node.nd_name,
  assetCount: node.nd_assets.length,
  portfolioCount: node.nd_portfolios.length,
}));
```

### Regional Portfolio Management

```typescript
// Get node-specific information for portfolio management
const nodeDetails = await nodeService.getById(nodeId);

// Use node information for regional trading strategies
// (implementation in portfolio/asset modules)
```

## Dependencies

### Internal Dependencies

- Asset module (entity relationships)
- Portfolio module (entity relationships)
- Common module (shared utilities)

### External Dependencies

- TypeORM: Database ORM
- class-validator: DTO validation
- NestJS: Framework components

## Development Notes

### Testing Strategy

- Unit tests for service methods
- Integration tests for database operations
- E2E tests for API endpoints
- Load testing for large grid networks

### Monitoring

- Node creation/update events
- Asset-node relationship changes
- Performance metrics for grid operations
- Geographic distribution analytics

This module provides the foundation for geographic organization within the energy trading platform, enabling sophisticated location-aware trading strategies and grid-conscious market operations.
