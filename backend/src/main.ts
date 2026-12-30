import { ValidationPipe, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GlobalHttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  app.setGlobalPrefix('api');

  const defaultOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://m774341105.github.io',
  ];
  const configuredOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((u) => u.trim()).filter(Boolean)
    : [];

  app.enableCors({
    origin: Array.from(new Set([...defaultOrigins, ...configuredOrigins])),
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new GlobalHttpExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('FPRS — Football Pitch Reservation System API')
    .setDescription(
      'RESTful API for FPRS featuring JWT Authentication, RBAC Authorization, ACID Multi-Slot Atomic Locking (5 min), Weekly Recurring Subscriptions, Offline Bookings, Auto-Refunds, and HMAC-SHA256 QR Match Passes.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT || 4000);
  await app.listen(port);
  logger.log(`FPRS Backend API running on http://localhost:${port}/api`);
  logger.log(`Swagger OpenAPI Docs available at http://localhost:${port}/api/docs`);
}

bootstrap();
