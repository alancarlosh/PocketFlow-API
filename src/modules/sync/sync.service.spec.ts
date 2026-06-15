import { Test, TestingModule } from '@nestjs/testing';
import { SyncService } from './sync.service';
import { TransactionsService } from '../transactions/transactions.service';
import { SyncSnapshotRequestDto } from './dto/sync-snapshot.dto';
import { BadRequestException } from '@nestjs/common';

describe('SyncService', () => {
  let service: SyncService;
  let transactionsService: TransactionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SyncService, TransactionsService],
    }).compile();

    service = module.get<SyncService>(SyncService);
    transactionsService = module.get<TransactionsService>(TransactionsService);

    // Clear sync history before each test
    service.clearSyncHistory();
  });

  afterEach(() => {
    service.clearSyncHistory();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('processSnapshot', () => {
    it('should process a valid snapshot from iOS client', async () => {
      // Create test data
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
        transactions: [
          {
            id: 'tx-1',
            clientId: 'client-1',
            amount: '1000',
            description: 'Test transaction',
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            syncedToSalesforce: false,
          },
        ],
        syncQueue: [
          {
            id: 'sync-1',
            type: 'transaction',
            entityId: 'tx-1',
            status: 'pending',
            createdAt: new Date().toISOString(),
          },
        ],
        lastSyncDate: new Date().toISOString(),
        deviceId: 'device-123',
        appVersion: '1.0.0',
      };

      // Create a transaction first
      const transaction = transactionsService.create({
        clientId: 'client-1',
        amount: 1000,
        description: 'Test transaction',
      });

      // Update snapshot with real transaction ID
      snapshot.transactions[0].id = transaction.id;
      snapshot.syncQueue[0].entityId = transaction.id;

      const response = await service.processSnapshot(snapshot);

      expect(response).toBeDefined();
      expect(response.statusCode).toBe(200);
      expect(response.message).toBe('Snapshot synchronized successfully');
      expect(response.snapshot).toBeDefined();
      expect(response.syncStats).toBeDefined();
      expect(response.syncStats.transactionsSynced).toBeGreaterThanOrEqual(0);
    });

    it('should throw BadRequestException if snapshot is invalid', async () => {
      const invalidSnapshot: any = {
        clients: [],
        transactions: undefined, // Missing required field
        syncQueue: [],
      };

      await expect(service.processSnapshot(invalidSnapshot)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should return response with sync stats', async () => {
      const snapshot: SyncSnapshotRequestDto = {
        clients: [],
        transactions: [],
        syncQueue: [],
        lastSyncDate: new Date().toISOString(),
      };

      const response = await service.processSnapshot(snapshot);

      expect(response.syncStats).toBeDefined();
      expect(response.syncStats.clientsSynced).toBe(0);
      expect(response.syncStats.transactionsSynced).toBe(0);
      expect(response.syncStats.queueEventsSynced).toBe(0);
      expect(response.syncStats.pendingSync).toBeDefined();
      expect(response.syncStats.failedSync).toBeDefined();
    });

    it('should include timestamp in response', async () => {
      const snapshot: SyncSnapshotRequestDto = {
        clients: [],
        transactions: [],
        syncQueue: [],
      };

      const response = await service.processSnapshot(snapshot);

      expect(response.timestamp).toBeDefined();
      expect(new Date(response.timestamp)).toBeInstanceOf(Date);
    });
  });

  describe('markTransactionAsSynced', () => {
    it('should mark transaction as synced', () => {
      // Create transaction
      const transaction = transactionsService.create({
        clientId: 'client-1',
        amount: 1500,
        description: 'Sync test',
      });

      // Process snapshot to mark as synced
      const snapshot: SyncSnapshotRequestDto = {
        clients: [],
        transactions: [
          {
            id: transaction.id,
            clientId: 'client-1',
            amount: '1500',
            description: 'Sync test',
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        syncQueue: [],
      };

      service.processSnapshot(snapshot).then(() => {
        const syncedTx = service.getSyncedTransaction(transaction.id);
        expect(syncedTx).toBeDefined();
        expect(syncedTx?.id).toBe(transaction.id);
        expect(syncedTx?.syncedAt).toBeDefined();
      });
    });
  });

  describe('getSyncedTransaction', () => {
    it('should retrieve synced transaction by ID', async () => {
      // Create and sync transaction
      const transaction = transactionsService.create({
        clientId: 'client-1',
        amount: 2000,
        description: 'Get synced test',
      });

      const snapshot: SyncSnapshotRequestDto = {
        clients: [],
        transactions: [
          {
            id: transaction.id,
            clientId: 'client-1',
            amount: '2000',
            description: 'Get synced test',
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        syncQueue: [],
      };

      await service.processSnapshot(snapshot);

      const syncedTx = service.getSyncedTransaction(transaction.id);
      expect(syncedTx).toBeDefined();
      expect(syncedTx?.id).toBe(transaction.id);
      expect(syncedTx?.status).toBe('synced');
    });

    it('should return null for non-existent synced transaction', () => {
      const syncedTx = service.getSyncedTransaction('non-existent-id');
      expect(syncedTx).toBeNull();
    });
  });

  describe('getAllSyncedTransactions', () => {
    it('should return all synced transactions', async () => {
      // Create multiple transactions
      const tx1 = transactionsService.create({
        clientId: 'client-1',
        amount: 1000,
        description: 'TX 1',
      });

      const tx2 = transactionsService.create({
        clientId: 'client-1',
        amount: 2000,
        description: 'TX 2',
      });

      const snapshot: SyncSnapshotRequestDto = {
        clients: [],
        transactions: [
          {
            id: tx1.id,
            clientId: 'client-1',
            amount: '1000',
            description: 'TX 1',
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: tx2.id,
            clientId: 'client-1',
            amount: '2000',
            description: 'TX 2',
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        syncQueue: [],
      };

      await service.processSnapshot(snapshot);

      const allSynced = service.getAllSyncedTransactions();
      expect(allSynced.length).toBeGreaterThan(0);
    });
  });

  describe('queueSync', () => {
    it('should queue sync event', () => {
      const event = service.queueSync('transaction', 'tx-123');

      expect(event).toBeDefined();
      expect(event.type).toBe('transaction');
      expect(event.entityId).toBe('tx-123');
      expect(event.status).toBe('pending');
    });

    it('should have unique ID for each queued event', () => {
      const event1 = service.queueSync('transaction', 'tx-1');
      const event2 = service.queueSync('transaction', 'tx-2');

      expect(event1.id).not.toBe(event2.id);
    });
  });

  describe('getPendingSync', () => {
    it('should return pending sync events', () => {
      service.queueSync('transaction', 'tx-1');
      service.queueSync('client', 'client-1');

      const pending = service.getPendingSync();

      expect(pending.length).toBe(2);
      expect(pending.every((e) => e.status === 'pending')).toBe(true);
    });

    it('should return empty array when no pending events', () => {
      const pending = service.getPendingSync();
      expect(pending).toEqual([]);
    });
  });

  describe('markAsSynced', () => {
    it('should mark sync event as synced', () => {
      const event = service.queueSync('transaction', 'tx-1');

      const marked = service.markAsSynced(event.id);

      expect(marked).toBeDefined();
      expect(marked?.status).toBe('synced');
      expect(marked?.syncedAt).toBeDefined();
    });

    it('should return null if event not found', () => {
      const marked = service.markAsSynced('non-existent-id');
      expect(marked).toBeNull();
    });
  });

  describe('markAsFailed', () => {
    it('should mark sync event as failed', () => {
      const event = service.queueSync('transaction', 'tx-1');

      const marked = service.markAsFailed(event.id, 'Network error');

      expect(marked).toBeDefined();
      expect(marked?.status).toBe('failed');
    });

    it('should return null if event not found', () => {
      const marked = service.markAsFailed('non-existent-id', 'Test error');
      expect(marked).toBeNull();
    });
  });

  describe('getSyncStatus', () => {
    it('should return sync status with counts', () => {
      service.queueSync('transaction', 'tx-1');
      service.queueSync('client', 'client-1');

      const status = service.getSyncStatus();

      expect(status).toBeDefined();
      expect(status.total).toBe(2);
      expect(status.pending).toBe(2);
      expect(status.synced).toBe(0);
      expect(status.failed).toBe(0);
    });

    it('should track synced and failed events', () => {
      const event1 = service.queueSync('transaction', 'tx-1');
      const event2 = service.queueSync('transaction', 'tx-2');
      const event3 = service.queueSync('transaction', 'tx-3');

      service.markAsSynced(event1.id);
      service.markAsFailed(event2.id);

      const status = service.getSyncStatus();

      expect(status.total).toBe(3);
      expect(status.pending).toBe(1);
      expect(status.synced).toBe(1);
      expect(status.failed).toBe(1);
    });
  });

  describe('clearSyncHistory', () => {
    it('should clear all sync history', () => {
      service.queueSync('transaction', 'tx-1');
      service.queueSync('transaction', 'tx-2');

      let status = service.getSyncStatus();
      expect(status.total).toBe(2);

      service.clearSyncHistory();

      status = service.getSyncStatus();
      expect(status.total).toBe(0);
      expect(status.pending).toBe(0);
    });
  });
});
