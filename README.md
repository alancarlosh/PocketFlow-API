# PocketFlow API

Professional backend API built with **NestJS** and **TypeScript** for the PocketFlow application.

## Features

✅ **Modular Architecture** - Organized into domain-specific modules  
✅ **User Management** - Registration, authentication, and user profiles  
✅ **Client Management** - Full CRUD operations for clients  
✅ **Transaction Handling** - Create and manage financial transactions  
✅ **Sync Queue** - Asynchronous synchronization system  
✅ **Salesforce Integration** - Mock integration ready for production setup  
✅ **Health Checks** - Liveness and readiness probes  
✅ **OpenAPI/Swagger** - Auto-generated API documentation  
✅ **Global Validation** - DTO-based validation with class-validator  
✅ **Error Handling** - Comprehensive exception filtering  
✅ **In-Memory Storage** - Mock data persistence (replace with database)  

## Project Structure

```
src/
├── modules/
│   ├── auth/              # Authentication (login/register)
│   ├── users/             # User management
│   ├── clients/           # Client management
│   ├── transactions/      # Transaction handling
│   ├── sync/              # Sync queue management
│   └── salesforce/        # Salesforce integration
├── common/
│   ├── filters/           # Exception filters
│   ├── pipes/             # Validation pipes
│   └── decorators/        # Custom decorators
├── config/                # Configuration (Swagger, etc.)
├── health/                # Health check endpoints
├── app.module.ts          # Root module
└── main.ts                # Application entry point
```

## Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0 or **yarn** >= 3.0.0

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

3. **Configure environment variables** in `.env`:
   ```env
   NODE_ENV=development
   PORT=3000
   JWT_SECRET=your-secret-key
   SALESFORCE_INSTANCE_URL=https://your-instance.salesforce.com
   # ... other variables
   ```

## Development

### Start Development Server

```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm run start:prod
```

## Testing

### Run Tests

```bash
npm test
```

### Run Tests with Coverage

```bash
npm run test:cov
```

### Watch Mode

```bash
npm run test:watch
```

## Code Quality

### Linting

```bash
npm run lint
```

### Fix Linting Issues

```bash
npm run lint:fix
```

### Format Code

```bash
npm run format
```

## API Endpoints

### Health Check
- `GET /health` - Health status
- `GET /health/ready` - Readiness probe
- `GET /health/live` - Liveness probe

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Users
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

### Clients
- `GET /clients` - Get all clients
- `GET /clients/:id` - Get client by ID
- `POST /clients` - Create client
- `PUT /clients/:id` - Update client
- `DELETE /clients/:id` - Delete client

### Transactions
- `GET /transactions` - Get all transactions
- `GET /transactions/:id` - Get transaction by ID
- `GET /transactions/client/:clientId` - Get transactions by client
- `POST /transactions` - Create transaction
- `PUT /transactions/:id` - Update transaction
- `DELETE /transactions/:id` - Delete transaction

### iOS Sync Endpoint
- `POST /v1/sync` - Sync snapshot from iOS client (PocketFlowRemoteAPIClient compatible)
- `GET /sync/status` - Get sync queue status
- `GET /sync/pending` - Get pending sync events
- `POST /sync/queue` - Queue an entity for sync
- `POST /sync/mark-synced/:eventId` - Mark sync event as synced
- `POST /sync/mark-failed/:eventId` - Mark sync event as failed
- `GET /sync/synced-transactions` - Get all synced transactions
- `GET /sync/synced-transactions/:transactionId` - Get synced transaction by ID

### Salesforce
- `GET /salesforce/auth-status` - Get auth status
- `POST /salesforce/authenticate` - Authenticate with Salesforce
- `GET /salesforce/pull-transactions` - Pull transactions from Salesforce
- `POST /salesforce/push-transaction/:id` - Push transaction to Salesforce
- `POST /salesforce/sync-client/:id` - Sync client to Salesforce

## API Documentation

Interactive API documentation is available at:
```
http://localhost:3000/api/docs
```

## Configuration

### Environment Variables

See `.env.example` for all available configuration options:

- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 3000)
- `HOST` - Server host (default: 0.0.0.0)
- `JWT_SECRET` - Secret key for JWT tokens
- `SALESFORCE_*` - Salesforce configuration
- `SYNC_ENABLED` - Enable/disable sync queue
- `LOG_LEVEL` - Logging level (debug/info/warn/error)

## Next Steps

### Database Integration
1. Install TypeORM or Prisma
2. Replace in-memory storage with database queries
3. Implement migrations

### Authentication
1. Implement JWT token generation with `@nestjs/jwt`
2. Create auth guards and middleware
3. Add password hashing with bcrypt

### Salesforce Integration
1. Configure real Salesforce OAuth credentials
2. Implement OAuth flow
3. Replace mock methods with real API calls

### Testing
1. Add unit tests for services
2. Add integration tests
3. Add e2e tests

### Production
1. Implement logging with Winston or Pino
2. Add request/response compression
3. Implement rate limiting
4. Add CI/CD pipeline

## Modules Overview

### Auth Module
Handles user registration and login with mock token generation.

### Users Module
Complete user management with CRUD operations and mock in-memory storage.

### Clients Module
Client entity management for business operations.

### Transactions Module
Transaction recording with Salesforce sync tracking.

### Sync Module
Queue-based synchronization system for async operations.

### Salesforce Module
Integration layer for Salesforce API (currently mocked).

### Health Module
Kubernetes-ready health check endpoints.

## iOS Sync Endpoint Documentation

### Overview
The `POST /v1/sync` endpoint provides a snapshot-based synchronization mechanism compatible with the PocketFlowRemoteAPIClient on iOS. This endpoint allows the mobile app to synchronize local data (clients, transactions, sync queue) with the backend server.

### Request Format

**Endpoint:** `POST /v1/sync`

**Request Body:**
```json
{
  "clients": [
    {
      "id": "uuid",
      "name": "Client Name",
      "email": "email@example.com",
      "phone": "+1234567890",
      "createdAt": "2026-06-14T20:00:00Z",
      "updatedAt": "2026-06-14T20:00:00Z"
    }
  ],
  "transactions": [
    {
      "id": "uuid",
      "clientId": "uuid",
      "amount": "1000.00",
      "description": "Transaction description",
      "status": "pending|completed|failed",
      "createdAt": "2026-06-14T20:00:00Z",
      "updatedAt": "2026-06-14T20:00:00Z"
    }
  ],
  "syncQueue": [
    {
      "id": "uuid",
      "type": "client|transaction",
      "entityId": "uuid",
      "status": "pending|synced|failed",
      "createdAt": "2026-06-14T20:00:00Z"
    }
  ],
  "lastSyncDate": "2026-06-14T20:00:00Z",
  "deviceId": "device-identifier",
  "appVersion": "1.0.0"
}
```

### Response Format

**Success Response (200 OK):**
```json
{
  "statusCode": 200,
  "message": "Snapshot synchronized successfully",
  "timestamp": "2026-06-15T04:58:05.754Z",
  "snapshot": {
    "clients": [...],
    "transactions": [...],
    "syncQueue": [...],
    "lastSyncDate": "2026-06-15T04:58:05.754Z",
    "syncedTransactionCount": 1,
    "pendingSyncCount": 1
  },
  "syncStats": {
    "clientsSynced": 1,
    "transactionsSynced": 1,
    "queueEventsSynced": 0,
    "pendingSync": 1,
    "failedSync": 0
  }
}
```

### Features

✅ **Validation** - All input data is validated via DTOs  
✅ **Transaction Processing** - Transactions are marked as synced  
✅ **Sync Tracking** - Track which transactions have been synchronized  
✅ **Metadata** - Response includes sync statistics and timestamps  
✅ **Error Handling** - Comprehensive validation error messages  

### Usage Example

```bash
curl -X POST http://localhost:3000/v1/sync \
  -H "Content-Type: application/json" \
  -d '{
    "clients": [...],
    "transactions": [...],
    "syncQueue": [],
    "lastSyncDate": "2026-06-14T20:00:00Z",
    "deviceId": "device-123",
    "appVersion": "1.0.0"
  }'
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## License

MIT

## Support

For issues and questions, please contact the PocketFlow team.

---

**Created with ❤️ by PocketFlow Team**
# PocketFlow-API
