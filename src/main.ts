import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { Logger } from '@nestjs/common/services/logger.service';

import { AppModule } from './app.module';
import { envs } from './configs';

/**
 * Bootstrap function - Initializes and configures the NestJS application
 */
async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule);

  // Configure CORS for cross-origin requests
  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:8080', '*'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'Origin',
      'X-Requested-With',
      'Cache-Control',
      'Pragma',
      'Expires',
      'If-Modified-Since',
      'If-None-Match',
      'X-HTTP-Method-Override',
      'Access-Control-Allow-Origin',
    ],
    credentials: true,
    optionsSuccessStatus: 200,
  });

  // Configure global validation pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Remove properties not in DTO
      forbidNonWhitelisted: true, // Throw error for unknown properties
    }),
  );

  // Log CORS configuration
  logger.log('🌐 CORS configurado para:');
  logger.log('- http://localhost:5173');
  logger.log('- http://localhost:8080');
  logger.log(
    '📋 Headers permitidos: Content-Type, Authorization, Accept, Origin, X-Requested-With, Cache-Control, Pragma, Expires, If-Modified-Since, If-None-Match',
  );

  // Start the application server
  await app.listen(envs.port);
}
void bootstrap();
