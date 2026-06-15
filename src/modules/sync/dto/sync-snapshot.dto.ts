import { IsArray, IsOptional, IsString, IsDateString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class SyncClientDto {
  @IsString()
  id!: string;

  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  email!: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsString()
  createdAt!: string;

  @IsString()
  updatedAt!: string;
}

export class SyncTransactionDto {
  @IsString()
  id!: string;

  @IsString()
  clientId!: string;

  @IsString()
  amount!: string;

  @IsString()
  description!: string;

  @IsString()
  status!: string;

  @IsString()
  createdAt!: string;

  @IsString()
  updatedAt!: string;

  @IsOptional()
  syncedToSalesforce?: boolean;
}

export class SyncQueueEventDto {
  @IsString()
  id!: string;

  @IsString()
  type!: string;

  @IsString()
  entityId!: string;

  @IsString()
  status!: string;

  @IsString()
  createdAt!: string;

  @IsOptional()
  @IsString()
  syncedAt?: string;
}

export class SyncSnapshotRequestDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SyncClientDto)
  clients!: SyncClientDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SyncTransactionDto)
  transactions!: SyncTransactionDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SyncQueueEventDto)
  syncQueue!: SyncQueueEventDto[];

  @IsOptional()
  @IsDateString()
  lastSyncDate?: string;

  @IsOptional()
  @IsString()
  deviceId?: string;

  @IsOptional()
  @IsString()
  appVersion?: string;
}
