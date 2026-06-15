import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter } from '@common/filters/all-exceptions.filter';
import { setupSwagger } from '@config/swagger.config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global filters
  app.useGlobalFilters(new AllExceptionsFilter());

  // CORS
  app.enableCors({
    origin: '*',
    credentials: true,
  });

  // Setup Swagger/OpenAPI
  setupSwagger(app);

  // Start application
  const port = process.env.PORT || 3000;
  const host = process.env.HOST || '0.0.0.0';

  await app.listen(port, host);

  console.log(
    `\n✅ PocketFlow API is running on http://${host}:${port}`,
  );
  console.log(`📚 Swagger Documentation: http://${host}:${port}/api/docs`);
  console.log(`❤️  Health Check: http://${host}:${port}/health\n`);
}

bootstrap().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
