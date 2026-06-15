import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('PocketFlow API')
    .setDescription(
      'Professional backend API for PocketFlow with modular architecture',
    )
    .setVersion('1.0.0')
    .addTag('health', 'Health check endpoints')
    .addTag('auth', 'Authentication endpoints')
    .addTag('users', 'User management endpoints')
    .addTag('clients', 'Client management endpoints')
    .addTag('transactions', 'Transaction management endpoints')
    .addTag('sync', 'Sync queue management')
    .addTag('salesforce', 'Salesforce integration endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
}
