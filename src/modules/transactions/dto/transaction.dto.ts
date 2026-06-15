import { IsString, IsNumber, IsEnum, IsUUID, IsOptional } from 'class-validator';

export enum TransactionStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export class CreateTransactionDto {
  @IsUUID()
  clientId!: string;

  @IsNumber()
  amount!: number;

  @IsString()
  description!: string;

  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;
}

export class UpdateTransactionDto {
  @IsOptional()
  @IsNumber()
  amount?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;
}
