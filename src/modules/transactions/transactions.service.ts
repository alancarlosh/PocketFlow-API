import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  CreateTransactionDto,
  UpdateTransactionDto,
  TransactionStatus,
} from './dto/transaction.dto';

export interface Transaction {
  id: string;
  clientId: string;
  amount: number;
  description: string;
  status: TransactionStatus;
  createdAt: Date;
  updatedAt: Date;
  syncedToSalesforce?: boolean;
}

@Injectable()
export class TransactionsService {
  private transactions: Map<string, Transaction> = new Map();

  create(createTransactionDto: CreateTransactionDto): Transaction {
    const id = uuidv4();
    const transaction: Transaction = {
      id,
      ...createTransactionDto,
      status: createTransactionDto.status || TransactionStatus.PENDING,
      syncedToSalesforce: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  findAll(): Transaction[] {
    return Array.from(this.transactions.values());
  }

  findById(id: string): Transaction | null {
    return this.transactions.get(id) || null;
  }

  findByClientId(clientId: string): Transaction[] {
    return Array.from(this.transactions.values()).filter(
      (t) => t.clientId === clientId,
    );
  }

  update(id: string, updateTransactionDto: UpdateTransactionDto): Transaction | null {
    const transaction = this.transactions.get(id);
    if (!transaction) return null;

    const updated: Transaction = {
      ...transaction,
      ...updateTransactionDto,
      updatedAt: new Date(),
    };
    this.transactions.set(id, updated);
    return updated;
  }

  markAsSynced(id: string): Transaction | null {
    const transaction = this.transactions.get(id);
    if (!transaction) return null;

    transaction.syncedToSalesforce = true;
    transaction.updatedAt = new Date();
    return transaction;
  }

  delete(id: string): boolean {
    return this.transactions.delete(id);
  }
}
