# HedgeIoT API

## Overview

HedgeIoT is a comprehensive energy trading platform API designed for flexibility service providers (FSPs), distribution system operators (DSOs), and other energy market participants. The platform enables trading of energy flexibility services through a sophisticated market mechanism with automated clearing and settlement processes.

## 🏗️ Architecture

The API is built using **NestJS** with **TypeORM** for database management, implementing a modular microservices-oriented architecture. The system supports real-time energy trading through Market Time Units (MTUs) with automated market clearing using linear programming optimization.

### Core Technologies

- **Framework**: NestJS (Node.js)
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT with Passport strategies
- **Message Queue**: RabbitMQ with AMQP
- **Optimization**: Linear Programming Solver (GLPK.js)
- **Maps Integration**: Google Maps Services
- **Documentation**: Swagger/OpenAPI
- **Scheduling**: NestJS Schedule (Cron jobs)

## 🚀 Quick Start

### Prerequisites

- Node.js (v16+)
- PostgreSQL database
- RabbitMQ server
- Google Maps API key (optional for location services)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd hedgeiot/api

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
npm run migration:run

# Start development server
npm run start:dev
```

### Environment Configuration

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=hedgeiot
DB_PASSWORD=password
DB_NAME=hedgeiot_db

# JWT Configuration
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret

# RabbitMQ
RABBITMQ_URL=amqp://localhost:5672

# Google Maps (optional)
GOOGLE_MAPS_API_KEY=your_google_maps_key

# Logging
LOGGING=true
```

### API Documentation

Once the server is running, visit:

- **Swagger UI**: `http://localhost:3000/api`
- **API Base URL**: `http://localhost:3000`

## 📋 Module Index

### Core Trading Modules

#### 🏢 [Company Module](src/company/README.md)

- Company registration and management
- Status approval workflows
- Role-based company categorization
- **Entities**: Company
- **Key Features**: VAT validation, status management, organizational structure

#### 👥 [Users Module](src/users/README.md)

- User account management
- Company association
- Role assignments
- **Entities**: User, UserCredentials
- **Key Features**: Multi-role support, company-based access control

#### 🔐 [Auth Module](src/auth/README.md)

- JWT-based authentication
- User registration with company creation
- Token management (access/refresh)
- **Security**: bcrypt password hashing, Passport strategies
- **Key Features**: Role-based access control, secure token handling

#### ⚡ [Asset Module](src/asset/README.md)

- Energy asset management (generation/consumption)
- Portfolio organization
- Asset lifecycle management
- **Entities**: Asset, Portfolio
- **Key Features**: Flexible asset types, portfolio-based trading

#### 📊 [Orders Module](src/orders/README.md)

- Energy trading order management
- Price-quantity pair bidding
- Order lifecycle and status tracking
- **Entities**: Order
- **Key Features**: Complex bidding strategies, market integration

#### ⏰ [Timeframes Module](src/timeframes/README.md)

- Market Time Unit (MTU) management
- Trading window scheduling
- Automated market procedures
- **Entities**: MTUEntity, TradingWindow
- **Key Features**: Automated scheduling, market timing control

#### 📈 [Aggregated Curves Module](src/aggregated-curves/README.md)

- Order aggregation into market curves
- Buy/sell curve generation
- Market clearing preparation
- **Entities**: AggregatedCurvePoint
- **Key Features**: Price-quantity curve creation, clearing integration

#### 🧮 [LP Solver Module](src/lp-solver/README.md)

- Linear programming optimization
- Market clearing calculations
- Optimal allocation algorithms
- **Key Features**: GLPK.js integration, welfare maximization

#### 💰 [Settlement Module](src/setllement/README.md)

- Trading result processing
- Payment calculations
- Settlement reporting
- **Entities**: SettlementResults
- **Key Features**: Financial reconciliation, automated settlement

### Supporting Modules

#### 🗺️ [Node Module](src/node/README.md)

- Trading location management
- Grid connection points
- Geographic organization
- **Entities**: Node
- **Key Features**: Location-based trading, grid topology

#### 📊 [Analytics Module](src/analytics/README.md)

- Market performance metrics
- Trading analytics
- Welfare calculations
- **Key Features**: Real-time dashboards, market insights

#### 🔔 [Notifications Module](src/notifications/README.md)

- System notifications
- Event-driven messaging
- User alerts
- **Entities**: Notification
- **Key Features**: Firebase integration, automated notifications

#### 📝 [Logger Module](src/logger/README.md)

- System activity logging
- Audit trail maintenance
- Request/response tracking
- **Entities**: Log
- **Key Features**: Database logging, security monitoring

#### 🗂️ [Roles Module](src/roles/README.md)

- Role-based access control
- Permission management
- User authorization
- **Entities**: Roles
- **Key Features**: Hierarchical permissions, flexible role system

#### 🐰 [RabbitMQ Module](src/rabbitmq/README.md)

- Message queue integration
- Event-driven architecture
- Asynchronous processing
- **Key Features**: Reliable messaging, scalable communication

#### 🛠️ [Common Module](src/common/README.md)

- Shared utilities and guards
- Authentication middleware
- Global types and interfaces
- **Key Features**: Security guards, request logging, shared components

#### 🗺️ [Location Module](src/location/README.md)

- Geographic services
- Google Maps integration
- Address management
- **Key Features**: Geocoding, location validation

## 🔄 Trading Flow

### 1. Market Preparation

```
Company Registration → Asset Registration → Portfolio Creation → Node Assignment
```

### 2. Order Submission

```
Trading Window Opens → Order Creation → Price-Quantity Pairs → Order Validation
```

### 3. Market Clearing

```
Trading Window Closes → Order Aggregation → LP Optimization → Clearing Results
```

### 4. Settlement

```
Clearing Results → Settlement Calculation → Payment Processing → Reporting
```

## 🕒 Automated Procedures

### Scheduled Tasks

- **Every 15 minutes**: MTU closure and market clearing
- **Daily at 09:05**: Next day timeframe creation
- **Weekly (Sunday)**: Next week timeframe creation

### Market Timing

- **MTU Duration**: 15 minutes
- **Trading Window**: Opens 30 minutes before MTU
- **Gate Closure**: 5 minutes before MTU start
- **Clearing Window**: 5 minutes for optimization

## 🛡️ Security Features

### Authentication & Authorization

- JWT-based session management
- Role-based access control (RBAC)
- Company-scoped data access
- Password security with bcrypt

### Data Protection

- Request/response logging
- Audit trail maintenance
- Input validation and sanitization
- SQL injection prevention

### API Security

- Rate limiting capabilities
- CORS configuration
- Helmet.js security headers
- Environment-based secrets

## 📊 Database Schema

### Key Relationships

```
Company 1:N Users
Company 1:N Assets
Company 1:N Portfolios
Portfolio 1:N Assets
Node 1:N Assets
Node 1:N Portfolios
MTU 1:1 TradingWindow
MTU 1:N Orders
MTU 1:N AggregatedCurvePoints
Order N:1 Portfolio
Order N:1 Company
Order N:1 Node
```

### Entity Overview

- **Core Entities**: Company, User, Asset, Portfolio, Order
- **Temporal Entities**: MTUEntity, TradingWindow
- **Market Entities**: AggregatedCurvePoint, SettlementResults
- **System Entities**: Log, Notification, Roles, Node

## 🔧 Development

### Available Scripts

```bash
# Development
npm run start:dev          # Start with hot reload
npm run start:debug        # Start with debug mode

# Building
npm run build              # Build for production
npm run start:prod         # Start production build

# Testing
npm run test               # Unit tests
npm run test:e2e          # End-to-end tests
npm run test:cov          # Test coverage

# Database
npm run migration:generate # Generate migration
npm run migration:run      # Run migrations
npm run seed              # Seed database

# Code Quality
npm run lint              # ESLint
npm run format            # Prettier formatting
```

### API Endpoints

All endpoints are documented in Swagger UI at `/api`. Key endpoint patterns:

- **Auth**: `/auth/*` - Authentication and registration
- **Company**: `/company/*` - Company management
- **Asset**: `/asset/*`, `/portfolio/*` - Asset and portfolio management
- **Order**: `/order/*` - Trading order operations
- **Timeframe**: `/timeframe/*` - Market timing
- **Analytics**: `/analytics/*` - Market insights

## 🚀 Deployment

### Production Considerations

- **Database**: PostgreSQL with connection pooling
- **Cache**: Redis for session and data caching
- **Load Balancing**: Nginx or similar reverse proxy
- **Process Management**: PM2 for Node.js processes
- **Monitoring**: Application and infrastructure monitoring
- **Logging**: Centralized log aggregation
- **Security**: SSL/TLS certificates, firewall configuration

### Docker Support

```bash
# Build Docker image
docker build -t hedgeiot-api .

# Run with Docker Compose
docker-compose up -d
```

### Environment-Specific Configuration

- **Development**: Hot reload, debug logging, test database
- **Staging**: Production-like environment, limited data
- **Production**: Optimized builds, production database, monitoring

## 📈 Performance

### Optimization Features

- **Database**: Indexed queries, optimized relations
- **Caching**: In-memory and Redis caching strategies
- **Async Processing**: Queue-based background tasks
- **Connection Pooling**: Database connection optimization

### Scalability Considerations

- **Horizontal Scaling**: Stateless API design
- **Microservices Ready**: Modular architecture
- **Event-Driven**: RabbitMQ for inter-service communication
- **Load Distribution**: Market clearing load balancing

## 📄 License

This project is licensed under the UNLICENSED license.

## 🏷️ Version

Current Version: 0.0.1

---

For detailed information about specific modules, please refer to the individual README files in each module directory.
