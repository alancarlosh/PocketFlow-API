import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { TransactionsService } from '../transactions/transactions.service';
import { TransactionStatus } from '../transactions/dto/transaction.dto';
import { SyncSnapshotRequestDto } from './dto/sync-snapshot.dto';
import {
  SyncSnapshotResponseDto,
  SyncResponseDto,
  SyncResponseTransactionDto,
} from './dto/sync-response.dto';

export interface SyncEvent {
  id: string;
  type: 'transaction' | 'client' | 'user';
  entityId: string;
  status: 'pending' | 'synced' | 'failed';
  createdAt: Date;
  syncedAt?: Date;
}

export interface SyncedTransaction {
  id: string;
  clientId: string;
  syncedAt: string;
  status: string;
}

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);
  private syncQueue: SyncEvent[] = [];
  private syncedTransactions: Map<string, SyncedTransaction> = new Map();

  constructor(private transactionsService: TransactionsService) {}

  queueSync(type: string, entityId: string): SyncEvent {
    const event: SyncEvent = {
      id: `${Date.now()}-${entityId}`,
      type: type as any,
      entityId,
      status: 'pending',
      createdAt: new Date(),
    };
    this.syncQueue.push(event);
    this.logger.debug(`Queued sync for ${type}:${entityId}`);
    return event;
  }

  getPendingSync(): SyncEvent[] {
    return this.syncQueue.filter((e) => e.status === 'pending');
  }

  markAsSynced(syncEventId: string): SyncEvent | null {
    const event = this.syncQueue.find((e) => e.id === syncEventId);
    if (!event) return null;

    event.status = 'synced';
    event.syncedAt = new Date();
    this.logger.debug(`Marked as synced: ${syncEventId}`);
    return event;
  }

  markAsFailed(syncEventId: string, reason?: string): SyncEvent | null {
    const event = this.syncQueue.find((e) => e.id === syncEventId);
    if (!event) return null;

    event.status = 'failed';
    this.logger.error(`Sync failed for ${syncEventId}: ${reason}`);
    return event;
  }

  getSyncStatus() {
    const pending = this.syncQueue.filter((e) => e.status === 'pending').length;
    const synced = this.syncQueue.filter((e) => e.status === 'synced').length;
    const failed = this.syncQueue.filter((e) => e.status === 'failed').length;

    return {
      total: this.syncQueue.length,
      pending,
      synced,
      failed,
      queue: this.syncQueue,
    };
  }

  /**
   * Process iOS snapshot and sync data
   * Compatible with PocketFlowRemoteAPIClient
   */
  async processSnapshot(
    snapshotRequest: SyncSnapshotRequestDto,
  ): Promise<SyncResponseDto> {
    try {
      this.logger.log('Processing snapshot sync from iOS client');

      // Validate snapshot
      if (!snapshotRequest.clients || !snapshotRequest.transactions) {
        throw new BadRequestException(
          'Invalid snapshot: missing clients or transactions',
        );
      }

      let clientsSynced = 0;
      let transactionsSynced = 0;
      let queueEventsSynced = 0;

      // Process transactions from snapshot
      for (const transactionDto of snapshotRequest.transactions) {
        try {
          // Mark transaction as synced locally
          const synced = this.markTransactionAsSynced(
            transactionDto.id,
            transactionDto.clientId,
          );
          if (synced) {
            transactionsSynced++;

            // Queue for Salesforce sync if not already synced
            if (!transactionDto.syncedToSalesforce) {
              this.queueSync('transaction', transactionDto.id);
            }
          }
        } catch (error) {
          this.logger.error(
            `Failed to process transaction ${transactionDto.id}`,
            error,
          );
        }
      }

      // Process sync queue events
      for (const queueEvent of snapshotRequest.syncQueue) {
        if (queueEvent.status === 'pending') {
          this.markAsSynced(queueEvent.id);
          queueEventsSynced++;
        }
      }

      // Build response snapshot
      const responseSnapshot = this.buildResponseSnapshot(
        snapshotRequest,
        transactionsSynced,
      );

      const syncStats = {
        clientsSynced,
        transactionsSynced,
        queueEventsSynced,
        pendingSync: this.getPendingSync().length,
        failedSync: this.syncQueue.filter((e) => e.status === 'failed').length,
      };

      this.logger.log(`Snapshot processed: ${transactionsSynced} transactions synced`);

      return {
        statusCode: 200,
        message: 'Snapshot synchronized successfully',
        timestamp: new Date().toISOString(),
        snapshot: responseSnapshot,
        syncStats,
      };
    } catch (error) {
      this.logger.error('Error processing snapshot', error);
      throw error;
    }
  }

  /**
   * Mark a transaction as synced
   */
  private markTransactionAsSynced(
    transactionId: string,
    clientId: string,
  ): boolean {
    try {
      // Mark in transactions service
      const transaction = this.transactionsService.findById(transactionId);
      if (!transaction) {
        return false;
      }

      // Update transaction status - mark as completed
      const updated = this.transactionsService.update(transactionId, {
        status: TransactionStatus.COMPLETED,
      });

      if (updated) {
        this.transactionsService.markAsSynced(transactionId);
      }

      // Track synced transaction
      this.syncedTransactions.set(transactionId, {
        id: transactionId,
        clientId,
        syncedAt: new Date().toISOString(),
        status: 'synced',
      });

      return true;
    } catch (error) {
      this.logger.error(`Error marking transaction ${transactionId} as synced`, error);
      return false;
    }
  }

  /**
   * Build response snapshot with updated data
   */
  private buildResponseSnapshot(
    requestSnapshot: SyncSnapshotRequestDto,
    transactionsSynced: number,
  ): SyncSnapshotResponseDto {
    // Transform transactions to response format
    const responseTransactions: SyncResponseTransactionDto[] =
      requestSnapshot.transactions.map((tx) => {
        const syncedRecord = this.syncedTransactions.get(tx.id);
        return {
          id: tx.id,
          clientId: tx.clientId,
          amount: tx.amount,
          description: tx.description,
          status: tx.status,
          createdAt: tx.createdAt,
          updatedAt: tx.updatedAt,
          syncedToSalesforce: tx.syncedToSalesforce || false,
          syncedAt: syncedRecord?.syncedAt,
        };
      });

    // Get pending sync count
    const pendingSyncCount = this.getPendingSync().length;

    return {
      clients: requestSnapshot.clients,
      transactions: responseTransactions,
      syncQueue: requestSnapshot.syncQueue,
      lastSyncDate: new Date().toISOString(),
      syncedTransactionCount: transactionsSynced,
      pendingSyncCount,
    };
  }

  /**
   * Get synced transaction by ID
   */
  getSyncedTransaction(transactionId: string): SyncedTransaction | null {
    return this.syncedTransactions.get(transactionId) || null;
  }

  /**
   * Get all synced transactions
   */
  getAllSyncedTransactions(): SyncedTransaction[] {
    return Array.from(this.syncedTransactions.values());
  }

  /**
   * Clear sync history (for testing)
   */
  clearSyncHistory(): void {
    this.syncedTransactions.clear();
    this.syncQueue = [];
    this.logger.debug('Sync history cleared');
  }
}
