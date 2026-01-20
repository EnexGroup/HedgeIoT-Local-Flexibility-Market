# hedgeIoT

A comprehensive platform for managing and optimizing IoT-based energy assets, providing real-time monitoring, analytics, and portfolio optimization.

## Features

- Asset and portfolio management
- Real-time monitoring and analytics
- Advanced LP-based optimization
- Multi-user support with role-based access control
- Settlement and order management
- Notifications and alerting system
- Geographic location tracking

## Getting Started

### Prerequisites

- Docker & Docker Compose
- Node.js (for local development)

### Quick Start

```bash
docker-compose up
```

The application will be available at `http://localhost`

### Project Structure

- `api/` - NestJS backend API
- `front/` - Nuxt 3 frontend application
- `letsencrypt/` - SSL certificate configuration

## Development

### API

```bash
cd api
npm install
npm run start:dev
```

### Frontend

```bash
cd front
npm install
npm run dev
```

## About

This platform has been developed by HEnEx in the context of the research project [Hedge IoT](https://hedgeiot.eu/).

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
