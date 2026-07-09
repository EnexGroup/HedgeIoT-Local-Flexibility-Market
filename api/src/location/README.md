# Location Module

## Overview

The Location module provides geographical and address management capabilities for the energy trading platform. It integrates with Google Maps services to handle address geocoding, coordinate conversion, and geographical data storage for energy assets. This module enables location-aware features and geographical analysis within the trading ecosystem.

## Key Features

- **Address Management**: Store and manage physical addresses for energy assets
- **Google Maps Integration**: Geocoding services for address-to-coordinate conversion
- **Coordinate Storage**: High-precision latitude/longitude storage
- **Asset Geographical Mapping**: Associate energy assets with geographical locations
- **Location Services**: Centralized geographical data management

## Architecture

### Entity Structure

**Location Entity (`location.entity.ts`)**

```typescript
export class Location {
  @PrimaryGeneratedColumn()
  lc_id: number;

  @Column({ unique: false })
  lc_address: string;

  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true })
  lc_lng: number;

  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true })
  lc_lat: number;

  @OneToMany(() => Asset, (asset) => asset)
  asset: Asset;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  lc_date_created: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  lc_date_updated: string;
}
```

**Key Characteristics:**

- **High Precision Coordinates**: Decimal(10,6) for 6 decimal place accuracy (~1 meter precision)
- **Nullable Coordinates**: Allows address storage without immediate geocoding
- **Asset Relationships**: One location can have multiple assets
- **Address Flexibility**: Non-unique addresses to support multiple assets at same location

### Service Architecture

#### GoogleMapsService (`gmap.service.ts`)

**Extends**: Google Maps Client for API integration
**Configuration**:

- API Key: `process.env.GOOGLE_MAPS_ACCESS_KEY`
- Proxy disabled for network compatibility
- Direct geocoding API integration

#### LocationService (`location.service.ts`)

**Dependencies**:

- Location repository for database operations
- GoogleMapsService for external API calls
- High-precision coordinate processing

## Core Components

### Google Maps Integration

#### `getCoordinates(address: string): Promise<LatLngLiteral>`

**Description**: Converts physical address to geographical coordinates using Google Geocoding API
**Parameters**:

- `address`: Physical address string to geocode
  **Returns**: Latitude and longitude coordinates with 6 decimal precision
  **Example Usage**:

```typescript
const coordinates = await googleMapsService.getCoordinates(
  '123 Energy Street, Athens, Greece',
);
// Returns: { lat: 37.975280, lng: 23.734720 }
```

**API Integration**:

```typescript
const googleRes = await this.geocode({
  params: {
    address: address,
    key: this.accessKey,
  },
  proxy: false,
});
```

### Location Service

#### `getCoordinates(address: string): Promise<LatLngLiteral>`

**Description**: Service wrapper for Google Maps geocoding with precision formatting
**Processing**:

- Calls Google Maps service for raw coordinates
- Formats coordinates to 6 decimal places for consistency
- Returns standardized coordinate format

**Precision Handling**:

```typescript
return {
  lat: parseFloat(lat.toFixed(6)),
  lng: parseFloat(lng.toFixed(6)),
};
```

## Business Logic

### Address Management

**Address Storage**

- Supports physical addresses for energy assets
- Currently non-unique to allow multiple assets per location
- Future enhancement may include uniqueness constraints
- Flexible format supporting various address styles

**Coordinate Generation**

- On-demand geocoding through Google Maps API
- High-precision storage for accurate geographical positioning
- Optional coordinates allow address storage without immediate geocoding
- Coordinate validation and formatting for consistency

### Asset Location Mapping

**One-to-Many Relationship**

- Single location can host multiple energy assets
- Supports solar farms, wind installations, storage facilities
- Enables geographical clustering and analysis
- Location-based asset management and reporting

**Geographical Features**

- Precise positioning for transmission cost calculations
- Location-aware trading strategies
- Regional market analysis capabilities
- Grid proximity calculations

## Integration Points

### Asset Module Integration

- Assets reference locations for geographical positioning
- Location data affects transmission costs and routing
- Asset clustering and geographical distribution analysis
- Physical infrastructure mapping

### Node Module Integration

- Location data complements grid node information
- Geographical positioning for network topology
- Distance calculations for transmission planning
- Regional grid distribution mapping

### Analytics Module Integration

- Geographical performance analysis
- Regional market trends and patterns
- Location-based efficiency metrics
- Spatial data visualization support

### Settlement Module Integration

- Location-based transmission cost calculations
- Geographical pricing adjustments
- Regional settlement processing
- Distance-based fee calculations

## Configuration and Setup

### Google Maps API Configuration

**Environment Variables**:

```bash
GOOGLE_MAPS_ACCESS_KEY=your_google_maps_api_key
```

**API Requirements**:

- Google Maps Platform account
- Geocoding API enabled
- Billing account configured
- Usage quotas and rate limits monitored

**Service Setup**:

```typescript
const googleMapsService = new GoogleMapsService();
const coordinates = await googleMapsService.getCoordinates(address);
```

### Database Configuration

**Decimal Precision**:

- Latitude/Longitude: `DECIMAL(10,6)`
- Precision: 6 decimal places (~1 meter accuracy)
- Range: -999.999999 to 999.999999
- Null values allowed for incomplete data

## Error Handling

### Common Error Scenarios

**Google Maps API Errors**:

- Invalid API key or quota exceeded
- Address not found or ambiguous
- Network connectivity issues
- Service rate limiting

**Database Errors**:

- Invalid coordinate ranges
- Address length constraints
- Relationship constraint violations
- Connection timeouts

**Service Integration Errors**:

- External service unavailability
- Proxy configuration issues
- Response parsing failures
- Data format inconsistencies

### Error Mitigation Strategies

**API Resilience**:

```typescript
async getCoordinates(address: string): Promise<LatLngLiteral | null> {
  try {
    const googleRes = await this.geocode({
      params: { address, key: this.accessKey },
      proxy: false,
    });

    if (googleRes.data.results.length === 0) {
      throw new Error('Address not found');
    }

    const { lng, lat } = googleRes.data.results[0].geometry.location;
    return { lng, lat };
  } catch (error) {
    this.logger.error(`Geocoding failed for address: ${address}`, error);
    return null; // Return null for failed geocoding
  }
}
```

## Performance Considerations

### API Usage Optimization

**Caching Strategy**:

- Cache geocoded coordinates to avoid repeated API calls
- Store coordinates in database for frequently used addresses
- Implement address normalization for cache efficiency
- Consider Redis caching for high-volume scenarios

**Rate Limiting**:

- Implement request throttling for Google Maps API
- Batch geocoding operations when possible
- Queue management for high-volume address processing
- Monitor API usage and costs

### Database Performance

**Indexing Strategy**:

- Index latitude and longitude columns for spatial queries
- Consider spatial indexes for geographical range queries
- Address indexing for text-based searches
- Asset relationship indexing for joins

**Query Optimization**:

- Use appropriate spatial query functions
- Limit precision for range queries
- Batch coordinate updates for efficiency
- Optimize asset location joins

## Security Considerations

### API Key Management

- Secure storage of Google Maps API key
- Environment variable configuration
- Key rotation and access control
- Usage monitoring and alerting

### Data Privacy

- Address information sensitivity
- Coordinate data accuracy implications
- Asset location confidentiality
- Compliance with data protection regulations

### Access Control

- Service-level access restrictions
- Module-based permission enforcement
- Audit logging for location access
- Rate limiting for abuse prevention

## Future Enhancements

### Planned Features

- Address validation and standardization
- Reverse geocoding (coordinates to address)
- Distance calculation utilities
- Spatial query optimization
- Multiple address formats support
- Address autocomplete integration

### Advanced Geographical Features

- Geofencing capabilities
- Proximity-based notifications
- Route calculation for asset management
- Weather data integration by location
- Regulatory zone mapping
- Environmental factor analysis

### Integration Roadmap

- GIS system integration
- Real-time location tracking
- Mobile application location services
- Advanced spatial analytics
- Third-party mapping service alternatives
- Offline location capabilities

## Usage Examples

### Basic Address Geocoding

```typescript
// Get coordinates for an energy asset location
const address = '123 Solar Farm Road, Athens, Greece';
const coordinates = await locationService.getCoordinates(address);

console.log(`Latitude: ${coordinates.lat}, Longitude: ${coordinates.lng}`);
// Output: Latitude: 37.975280, Longitude: 23.734720
```

### Asset Location Management

```typescript
// Create location for new energy asset
const location = await locationRepository.save({
  lc_address: '456 Wind Farm Avenue, Thessaloniki, Greece',
  lc_lat: 40.640063,
  lc_lng: 22.944419,
});

// Associate asset with location
const asset = await assetRepository.save({
  ast_name: 'Northern Wind Farm',
  ast_location_id: location.lc_id,
  // ... other asset properties
});
```

### Batch Geocoding

```typescript
// Process multiple addresses
const addresses = [
  'Solar Installation Alpha, Crete, Greece',
  'Wind Farm Beta, Peloponnese, Greece',
  'Storage Facility Gamma, Macedonia, Greece',
];

const locations = await Promise.all(
  addresses.map(async (address) => {
    const coordinates = await locationService.getCoordinates(address);
    return {
      lc_address: address,
      lc_lat: coordinates.lat,
      lc_lng: coordinates.lng,
    };
  }),
);

await locationRepository.save(locations);
```

### Spatial Queries

```typescript
// Find assets within geographical range (requires spatial functions)
const nearbyAssets = await assetRepository
  .createQueryBuilder('asset')
  .innerJoin('asset.location', 'location')
  .where(
    'ST_Distance_Sphere(point(location.lc_lng, location.lc_lat), point(:lng, :lat)) < :radius',
  )
  .setParameters({
    lng: targetLongitude,
    lat: targetLatitude,
    radius: 50000, // 50km in meters
  })
  .getMany();
```

## Dependencies

### External Dependencies

- `@googlemaps/google-maps-services-js`: Google Maps API client
- TypeORM: Database ORM for entity management
- NestJS: Framework components and dependency injection

### Internal Dependencies

- Asset module: Location-asset relationships
- Common module: Shared utilities and configuration

### Environment Dependencies

- Google Maps Platform account and API key
- Network connectivity for external API calls
- Database with decimal precision support

## Development Notes

### Testing Strategy

- Unit tests for coordinate conversion and formatting
- Integration tests with Google Maps API (use test keys)
- Mock services for offline testing
- Spatial query testing with sample data
- Performance testing for batch operations

### Monitoring and Observability

- Google Maps API usage and cost tracking
- Geocoding success/failure rates
- Database query performance for spatial operations
- Location data quality and accuracy metrics
- Service availability and response times

This module provides essential geographical capabilities for the energy trading platform, enabling location-aware features and supporting sophisticated spatial analysis for energy asset management and trading optimization.
