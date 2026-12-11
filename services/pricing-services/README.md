# Pricing Service

FlowShip microservice written in **Node.js + TypeScript + Express**.

It exposes pricing information and serves as the foundation for a service that will later integrate a database, Eureka registration, OpenFeign calls from Spring Boot services, resilience and observability.

## Architecture

The code follows a layered, Spring Boot-inspired separation of concerns:

```text
Route
→ Controller
→ Service
→ Repository (later)
→ Database (later)
```

- **Routes** (`src/routes`) only map HTTP verbs and paths to controller methods.
- **Controllers** (`src/controllers`) receive the request, call the service and return the HTTP response. They contain no business rules.
- **Services** (`src/services`) contain the business logic and are the only layer that will talk to repositories.
- **Domain/data layer** does not exist yet; `PricingService` returns in-memory data.

### Centralized exceptions

```text
AppException
→ centralized custom exceptions (NotFoundException, ...)

errorMiddleware
→ centralized HTTP exception handling
```

`AppException` is the base class for application errors, carrying a `statusCode` and an `errorCode`. `NotFoundException` extends it with `404` / `NOT_FOUND`.

`errorMiddleware` is the single Express error handler. It converts `AppException` instances into a structured JSON error response and hides unexpected errors behind a generic `500` message. Stack traces are never returned to the client.

This is intentionally similar, conceptually, to Spring Boot:

| This service | Spring Boot |
| --- | --- |
| Controller | `@RestController` |
| Service | `@Service` |
| `AppException` | custom runtime exception |
| `errorMiddleware` | `@ControllerAdvice` / `@ExceptionHandler` |

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | Liveness/health response, independent of `PricingService` |
| GET | `/pricing/test` | Returns the sample pricing response |
| GET | `/pricing/:id` | Returns pricing for an ID; `1` is the only known ID |

### `GET /health`

```json
{ "status": "UP", "service": "pricing-service" }
```

### `GET /pricing/test`

```json
{
  "service": "pricing-service",
  "message": "Pricing service is running",
  "price": 79.5,
  "currency": "MAD"
}
```

### `GET /pricing/:id`

`/pricing/1` returns the sample pricing response (`200`). Any other ID throws `NotFoundException` and returns a structured `404`:

```json
{
  "status": 404,
  "error": "NOT_FOUND",
  "message": "Pricing information not found",
  "timestamp": "2026-12-05T22:53:33.666Z",
  "path": "/pricing/999"
}
```

Unknown routes also return a structured `404` JSON response instead of Express's default HTML.

## Getting started

```bash
npm install
cp .env.example .env   # optional: defaults are used when .env is absent
npm run dev
```

The service starts on `http://localhost:3001`.

### Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `dev` | `tsx watch src/server.ts` | Development server with reload |
| `build` | `tsc` | Compile to `dist/` |
| `start` | `node dist/server.js` | Run the compiled build |
| `typecheck` | `tsc --noEmit` | Type-check without emitting |

### Environment

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3001` | HTTP port |
| `SERVICE_NAME` | `pricing-service` | Service name reported in responses |

## Project structure

```text
src/
├── config/
│   └── env.ts
├── controllers/
│   └── pricing.controller.ts
├── services/
│   └── pricing.service.ts
├── routes/
│   └── pricing.routes.ts
├── exceptions/
│   ├── app.exception.ts
│   └── not-found.exception.ts
├── middleware/
│   └── error.middleware.ts
├── types/
│   └── pricing.ts
├── app.ts
└── server.ts
```

## Current scope

There is currently **no**:

- database or persistence layer
- Eureka service discovery
- Kafka or messaging
- Redis or caching
- authentication or authorization
- Docker packaging

These will be added in later phases. The layering above is already ready for a future `Controller → Service → Repository → Database` flow.
