# PocketFlow API - Development Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run start:dev
```

The API will be available at: **http://localhost:3000**

### 3. Access Documentation
- **Swagger/OpenAPI**: http://localhost:3000/api/docs
- **Health Check**: http://localhost:3000/health

## Environment Setup

Copy the example environment file and configure as needed:
```bash
cp .env.example .env
```

Key variables:
- `NODE_ENV` - Set to `development` for dev environment
- `PORT` - Server port (default: 3000)
- `JWT_SECRET` - Change from default in production

## Available Commands

### Development
```bash
npm run start:dev      # Start with auto-reload
npm run start:debug    # Start with debugging enabled
```

### Production
```bash
npm run build          # Compile TypeScript
npm run start:prod     # Start compiled application
```

### Testing
```bash
npm test              # Run all tests
npm run test:watch   # Run tests in watch mode
npm run test:cov     # Run tests with coverage report
```

### Code Quality
```bash
npm run lint         # Run ESLint
npm run lint:fix     # Fix linting issues
npm run format       # Format code with Prettier
```

## Project Structure

```
src/
├── main.ts                 # Application entry point
├── app.module.ts           # Root NestJS module
├── modules/                # Feature modules
│   ├── auth/              # Authentication (login/register)
│   ├── users/             # User management
│   ├── clients/           # Client management
│   ├── transactions/      # Transaction handling
│   ├── sync/              # Sync queue management
│   └── salesforce/        # Salesforce integration
├── common/                # Shared utilities
│   ├── filters/          # Exception filters
│   ├── pipes/            # Validation pipes
│   └── decorators/       # Custom decorators
├── config/               # Configuration
└── health/              # Health check endpoints
```

## API Endpoints

### Health
- `GET /health` - Health status
- `GET /health/ready` - Readiness probe
- `GET /health/live` - Liveness probe

### Auth
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Users
- `GET /users` - List all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

### Clients
- `GET /clients` - List all clients
- `GET /clients/:id` - Get client by ID
- `POST /clients` - Create client
- `PUT /clients/:id` - Update client
- `DELETE /clients/:id` - Delete client

### Transactions
- `GET /transactions` - List all transactions
- `GET /transactions/:id` - Get transaction by ID
- `GET /transactions/client/:clientId` - Get client transactions
- `POST /transactions` - Create transaction
- `PUT /transactions/:id` - Update transaction
- `DELETE /transactions/:id` - Delete transaction

### Sync Queue
- `GET /sync/status` - Queue status
- `GET /sync/pending` - Pending sync events
- `POST /sync/queue` - Queue for sync
- `POST /sync/mark-synced/:eventId` - Mark as synced
- `POST /sync/mark-failed/:eventId` - Mark as failed

### Salesforce
- `GET /salesforce/auth-status` - Auth status
- `POST /salesforce/authenticate` - Authenticate
- `GET /salesforce/pull-transactions` - Pull transactions
- `POST /salesforce/push-transaction/:id` - Push transaction
- `POST /salesforce/sync-client/:id` - Sync client

## Data Storage

Currently uses in-memory storage (Map). To use a database:

1. Install TypeORM or Prisma
2. Create database entities/models
3. Replace Map-based services with repository pattern
4. Run migrations

## Testing

### Run Tests
```bash
npm test
```

### Example Test
```bash
npm test -- users.service.spec.ts
```

### Coverage Report
```bash
npm run test:cov
```

## Debugging

### With VS Code Debugger
```bash
npm run start:debug
```

Then attach VS Code debugger to the process.

### Console Logging
Services use `Logger` from `@nestjs/common`:
```typescript
private readonly logger = new Logger(MyService.name);
this.logger.log('Message');
```

## Common Issues

### Port Already in Use
```bash
# Change port in .env
PORT=3001
```

### Module Not Found
```bash
# Clear dist and rebuild
rm -rf dist
npm run build
```

### TypeScript Errors
```bash
# Update TS types
npm install --save-dev @types/uuid
```

## Next Steps

1. **Database Integration**
   - Choose: PostgreSQL, MongoDB, etc.
   - Install: TypeORM or Prisma
   - Migrate: Replace in-memory storage

2. **Authentication**
   - Implement JWT tokens
   - Add password hashing (bcrypt)
   - Create auth guards

3. **Salesforce Real Integration**
   - Configure OAuth credentials
   - Implement real API calls
   - Add error handling

4. **Testing**
   - Add integration tests
   - Add e2e tests
   - Increase coverage

5. **Monitoring**
   - Add Winston/Pino logging
   - Implement health checks
   - Add metrics collection

## Useful Commands

```bash
# Generate module
nest g module modules/newfeature

# Generate service
nest g service modules/newfeature

# Generate controller
nest g controller modules/newfeature

# Format all files
npm run format

# Run linter
npm run lint
```

## Documentation

- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [Class Validator](https://github.com/typestack/class-validator)
- [Swagger/OpenAPI](https://swagger.io/)

## Support

For questions or issues, refer to the main [README.md](./README.md).
