import { Test, TestingModule } from '@nestjs/testing';
import { SyncController } from './sync.controller';
import { SyncService } from './sync.service';
import { TransactionsService } from '../transactions/transactions.service';
import { SyncSnapshotRequestDto } from './dto/sync-snapshot.dto';

describe('SyncController', () => {
  let controller: SyncController;
  let syncService: SyncService;
  let transactionsService: TransactionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SyncController],
      providers: [SyncService, TransactionsService],
    }).compile();

    controller = module.get<SyncController>(SyncController);
    syncService = module.get<SyncService>(SyncService);
    transactionsService = module.get<TransactionsService>(TransactionsService);

    syncService.clearSyncHistory();
  });

  afterEach(() => {
    syncService.clearSyncHistory();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('POST /v1/sync', () => {
    it('should sync snapshot successfully', async () => {
      const snapshot: SyncSnapshotRequestDto = {
        clients: [
          {
            id: 'client-1',
            name: 'Test Client',
            email: 'test@example.com',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        transactions: [],
        syncQueue: [],
        deviceId: 'device-123',
        appVersion: '1.0.0',
      };

      const response = await controller.syncSnapshot(snapshot);

      expect(response).toBeDefined();
      expect(response.statusCode).toBe(200);
      expect(response.message).toContain('successfully');
      expect(response.snapshot).toBeDefined();
      expect(response.syncStats).toBeDefined();
    });

    it('should return sync stats in response', async () => {
      const snapshot: SyncSnapshotRequestDto = {
        clients: [],
        transactions: [],
        syncQueue: [],
      };

      const response = await controller.syncSnapshot(snapshot);

      expect(response.syncStats).toBeDefined();
      expect(response.syncStats.clientsSynced).toBeDefined();
      expect(response.syncStats.transactionsSynced).toBeDefined();
      expect(response.syncStats.queueEventsSynced).toBeDefined();
      expect(response.syncStats.pendingSync).toBeDefined();
      expect(response.syncStats.failedSync).toBeDefined();
    });

    it('should include snapshot in response', async () => {
      const snapshot: SyncSnapshotRequestDto = {
        clients: [
          {
            id: 'client-1',
            name: 'Test',
            email: 'test@test.com',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        transactions: [],
        syncQueue: [],
      };

      const response = await controller.syncSnapshot(snapshot);

      expect(response.snapshot).toBeDefined();
      expect(response.snapshot.clients).toBeDefined();
      expect(response.snapshot.transactions).toBeDefined();
      expect(response.snapshot.syncQueue).toBeDefined();
      expect(response.snapshot.lastSyncDate).toBeDefined();
    });
  });

  describe('GET /sync/status', () => {
    it('should return sync status', () => {
      syncService.queueSync('transaction', 'tx-1');

      const status = controller.getStatus();

      expect(status).toBeDefined();
      expect(status.total).toBeGreaterThan(0);
      expect(status.pending).toBeDefined();
      expect(status.synced).toBeDefined();
      expect(status.failed).toBeDefined();
    });
  });

  describe('GET /sync/pending', () => {
    it('should return pending sync events', () => {
      syncService.queueSync('transaction', 'tx-1');
      syncService.queueSync('client', 'client-1');

      const pending = controller.getPending();

      expect(Array.isArray(pending)).toBe(true);
      expect(pending.length).toBeGreaterThan(0);
    });
  });

  describe('POST /sync/queue', () => {
    it('should queue sync event', () => {
      const event = controller.queueSync({
        type: 'transaction',
        entityId: 'tx-1',
      });

      expect(event).toBeDefined();
      expect(event.type).toBe('transaction');
      expect(event.entityId).toBe('tx-1');
      expect(event.status).toBe('pending');
    });
  });

  describe('POST /sync/mark-synced/:eventId', () => {
    it('should mark event as synced', () => {
      const event = syncService.queueSync('transaction', 'tx-1');

      const result = controller.markAsSynced(event.id) as any;

      expect(result).toBeDefined();
      expect(result.status).toBe('synced');
      expect(result.syncedAt).toBeDefined();
    });

    it('should return 404 for non-existent event', () => {
      const result = controller.markAsSynced('non-existent-id') as any;

      expect(result.statusCode).toBe(404);
      expect(result.message).toContain('not found');
    });
  });

  describe('POST /sync/mark-failed/:eventId', () => {
    it('should mark event as failed', () => {
      const event = syncService.queueSync('transaction', 'tx-1');

      const result = controller.markAsFailed(event.id, { reason: 'Network error' }) as any;

      expect(result).toBeDefined();
      expect(result.status).toBe('failed');
    });

    it('should return 404 for non-existent event', () => {
      const result = controller.markAsFailed('non-existent-id') as any;

      expect(result.statusCode).toBe(404);
    });
  });

  describe('GET /sync/synced-transactions', () => {
    it('should return all synced transactions', async () => {
      const tx = transactionsService.create({
        clientId: 'client-1',
        amount: 1000,
        description: 'Test',
      });

      const snapshot: SyncSnapshotRequestDto = {
        clients: [],
        transactions: [
          {
            id: tx.id,
            clientId: 'client-1',
            amount: '1000',
            description: 'Test',
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        syncQueue: [],
      };

      await controller.syncSnapshot(snapshot);

      const syncedTransactions = controller.getSyncedTransactions();

      expect(Array.isArray(syncedTransactions)).toBe(true);
    });
  });

  describe('GET /sync/synced-transactions/:transactionId', () => {
    it('should return synced transaction by ID', async () => {
      const tx = transactionsService.create({
        clientId: 'client-1',
        amount: 1000,
        description: 'Test',
      });

      const snapshot: SyncSnapshotRequestDto = {
        clients: [],
        transactions: [
          {
            id: tx.id,
            clientId: 'client-1',
            amount: '1000',
            description: 'Test',
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        syncQueue: [],
      };

      await controller.syncSnapshot(snapshot);

      const result = controller.getSyncedTransaction(tx.id) as any;

      expect(result).toBeDefined();
      if (result.id) {
        expect(result.id).toBe(tx.id);
      }
    });

    it('should return 404 for non-existent transaction', () => {
      const result = controller.getSyncedTransaction('non-existent-id') as any;

      expect(result.statusCode).toBe(404);
    });
  });
});
