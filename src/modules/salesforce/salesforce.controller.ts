import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SalesforceService } from './salesforce.service';

@ApiTags('salesforce')
@Controller('salesforce')
export class SalesforceController {
  constructor(private salesforceService: SalesforceService) {}

  @Get('auth-status')
  @ApiOperation({ summary: 'Get Salesforce authentication status' })
  @ApiResponse({ status: 200, description: 'Auth status' })
  getAuthStatus() {
    return this.salesforceService.getAuthStatus();
  }

  @Post('authenticate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate with Salesforce' })
  @ApiResponse({ status: 200, description: 'Authenticated successfully' })
  authenticate() {
    return this.salesforceService.authenticate();
  }

  @Get('pull-transactions')
  @ApiOperation({ summary: 'Pull transactions from Salesforce' })
  @ApiResponse({ status: 200, description: 'Transactions pulled' })
  async pullTransactions() {
    return await this.salesforceService.pullTransactions();
  }

  @Post('push-transaction/:transactionId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Push transaction to Salesforce' })
  @ApiResponse({ status: 200, description: 'Transaction pushed' })
  async pushTransaction(
    @Param('transactionId') transactionId: string,
    @Body() data: any,
  ) {
    return await this.salesforceService.pushTransaction(transactionId, data);
  }

  @Post('sync-client/:clientId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sync client with Salesforce' })
  @ApiResponse({ status: 200, description: 'Client synced' })
  async syncClient(
    @Param('clientId') clientId: string,
    @Body() data: any,
  ) {
    return await this.salesforceService.syncClient(clientId, data);
  }
}
