import { Controller, Get, Post, Param, Body, HttpStatus, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SyncService } from './sync.service';
import { SyncSnapshotRequestDto } from './dto/sync-snapshot.dto';
import { SyncResponseDto } from './dto/sync-response.dto';

@ApiTags('sync')
@Controller()
export class SyncController {
  constructor(private syncService: SyncService) {}

  @Post('v1/sync')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sync snapshot from iOS client (PocketFlowRemoteAPIClient compatible)' })
  @ApiResponse({ status: 200, description: 'Snapshot synced successfully', type: SyncResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid snapshot data' })
  async syncSnapshot(@Body() snapshotRequest: SyncSnapshotRequestDto): Promise<SyncResponseDto> {
    return await this.syncService.processSnapshot(snapshotRequest);
  }

  @Get('sync/status')
  @ApiOperation({ summary: 'Get sync queue status' })
  @ApiResponse({ status: 200, description: 'Sync status' })
  getStatus() {
    return this.syncService.getSyncStatus();
  }

  @Get('sync/pending')
  @ApiOperation({ summary: 'Get pending sync events' })
  @ApiResponse({ status: 200, description: 'Pending sync events' })
  getPending() {
    return this.syncService.getPendingSync();
  }

  @Post('sync/queue')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Queue an entity for sync' })
  @ApiResponse({ status: 201, description: 'Sync event queued' })
  queueSync(@Body() body: { type: string; entityId: string }) {
    return this.syncService.queueSync(body.type, body.entityId);
  }

  @Post('sync/mark-synced/:eventId')
  @ApiOperation({ summary: 'Mark sync event as synced' })
  @ApiResponse({ status: 200, description: 'Sync event marked as synced' })
  markAsSynced(@Param('eventId') eventId: string) {
    const event = this.syncService.markAsSynced(eventId);
    if (!event) {
      return { statusCode: 404, message: 'Sync event not found' };
    }
    return event;
  }

  @Post('sync/mark-failed/:eventId')
  @ApiOperation({ summary: 'Mark sync event as failed' })
  @ApiResponse({ status: 200, description: 'Sync event marked as failed' })
  markAsFailed(
    @Param('eventId') eventId: string,
    @Body() body?: { reason?: string },
  ) {
    const reason = body?.reason;
    const event = this.syncService.markAsFailed(eventId, reason);
    if (!event) {
      return { statusCode: 404, message: 'Sync event not found' };
    }
    return event;
  }

  @Get('sync/synced-transactions')
  @ApiOperation({ summary: 'Get all synced transactions' })
  @ApiResponse({ status: 200, description: 'List of synced transactions' })
  getSyncedTransactions() {
    return this.syncService.getAllSyncedTransactions();
  }

  @Get('sync/synced-transactions/:transactionId')
  @ApiOperation({ summary: 'Get synced transaction by ID' })
  @ApiResponse({ status: 200, description: 'Synced transaction' })
  getSyncedTransaction(@Param('transactionId') transactionId: string) {
    const transaction = this.syncService.getSyncedTransaction(transactionId);
    if (!transaction) {
      return { statusCode: 404, message: 'Synced transaction not found' };
    }
    return transaction;
  }
}
