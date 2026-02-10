# Crypto Exchange API Gateway

A production-grade, low-latency API Gateway built with **Fastify**, **TypeScript**, and **Redis**.

## Architecture Overview

This gateway acts as a single entry point for all microservices. It handles:
- **Authentication**: JWT for users/admins and API Keys for internal services.
- **Rate Limiting**: Redis-backed rate limiting per path and per user/IP.
- **Proxying**: Low-latency request forwarding to backend services (Trade, Wallet, Analytics).
- **Observability**: Prometheus metrics and structured logging via Pino.
- **Security**: Security headers, CORS, and request validation.

### Performance
- Uses **Fastify hooks** for minimal request lifecycle overhead.
- Built-in **Keep-alive** and **JSON serialization** optimizations.
- Target overhead: `<50ms`.

## Features

### 1. Authentication & RBAC
- **JWT**: Authenticates users and admins.
- **API Key**: Support for `x-api-key` header for internal service communication.
- Role-based access logic implemented in middlewares.

### 2. Intelligent Rate Limiting
- **Trades**: 5 requests/sec/user (Configurable).
- **Wallet**: 60 requests/min/user (Configurable).
- **Public**: 30 requests/min/IP.
- Prevents DDoS and abusive API usage.

### 3. Request Routing
- `/trade/*` -> Trade Service
- `/wallet/*` -> Wallet Service
- `/analytics/*` -> Analytics Service
- Supports custom per-route configurations.

## Setup & Running

### Local Development
1. Install dependencies: `npm install`
2. Start Redis (locally or via Docker).
3. Run in dev mode: `npm run dev`

### Production with Docker
```bash
docker-compose up --build
```

## API Endpoints

- `GET /health`: Health status.
- `GET /metrics`: Prometheus compatible metrics.
- `ANY /trade/*`: Proxy to Trade microservice.
- `ANY /wallet/*`: Proxy to Wallet microservice.
- `ANY /analytics/*`: Proxy to Analytics microservice.

## Directory Structure
- `src/config`: Environment and app configuration.
- `src/plugins`: Fastify plugin registrations (Redis, JWT, etc).
- `src/middlewares`: Auth and RBAC logic.
- `src/routes`: Proxy routing and rate limit definitions.
- `src/utils`: Logging and helper utilities.
