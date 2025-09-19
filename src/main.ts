import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { Logger } from '@nestjs/common/services/logger.service';

import { AppModule } from './app.module';
import { envs } from './configs';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule);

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

  // pipe options
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Log para debugging CORS
  logger.log('🌐 CORS configurado para:');
  logger.log('- http://localhost:5173');
  logger.log('- http://localhost:8080');
  logger.log(
    '📋 Headers permitidos: Content-Type, Authorization, Accept, Origin, X-Requested-With, Cache-Control, Pragma, Expires, If-Modified-Since, If-None-Match',
  );

  await app.listen(envs.port);
}
void bootstrap();
