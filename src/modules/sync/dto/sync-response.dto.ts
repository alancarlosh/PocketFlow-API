export class SyncResponseClientDto {
  id!: string;
  name!: string;
  description?: string;
  email!: string;
  phone?: string;
  createdAt!: string;
  updatedAt!: string;
}

export class SyncResponseTransactionDto {
  id!: string;
  clientId!: string;
  amount!: string;
  description!: string;
  status!: string;
  createdAt!: string;
  updatedAt!: string;
  syncedToSalesforce?: boolean;
  syncedAt?: string;
}

export class SyncResponseQueueEventDto {
  id!: string;
  type!: string;
  entityId!: string;
  status!: string;
  createdAt!: string;
  syncedAt?: string;
}

export class SyncSnapshotResponseDto {
  clients!: SyncResponseClientDto[];
  transactions!: SyncResponseTransactionDto[];
  syncQueue!: SyncResponseQueueEventDto[];
  lastSyncDate!: string;
  syncedTransactionCount!: number;
  pendingSyncCount!: number;
}

export class SyncResponseDto {
  statusCode!: number;
  message!: string;
  timestamp!: string;
  snapshot!: SyncSnapshotResponseDto;
  syncStats!: {
    clientsSynced: number;
    transactionsSynced: number;
    queueEventsSynced: number;
    pendingSync: number;
    failedSync: number;
  };
}
