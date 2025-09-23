import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { Logger } from '@nestjs/common/services/logger.service';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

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
      transform: true, // Transform payload to DTO instances
    }),
  );

  // Swagger API Documentation Configuration
  const config = new DocumentBuilder()
    .setTitle('User Management API')
    .setDescription(
      `
       Administrator with full access to user management
    `,
    )
    .setVersion('1.0')
    .setContact(
      'Development Team',
      'https://yourcompany.com',
      'dev@yourcompany.com',
    )
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    // Tags removidos - ya no aparecerán en la documentación
    // .addTag('Authentication', 'User registration, login, and token validation')
    // .addTag('User Profile', 'User profile management and updates')
    // .addTag('User Administration', 'Administrative user management operations')
    // .addTag('Discord OAuth', 'Discord authentication integration')
    // .addTag('Statistics', 'User statistics and analytics')
    .addServer('http://localhost:3000', 'Development server')
    .addServer('https://api.yourapp.com', 'Production server')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'User Management API Documentation',
    customfavIcon: 'https://nestjs.com/img/logo-small.svg',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      defaultModelsExpandDepth: -1, // Oculta la sección de Schemas/Models
      docExpansion: 'none', // Colapsa todas las secciones por defecto
      filter: true, // Habilita el filtro de búsqueda
      showExtensions: true,
      showCommonExtensions: true,
    },
  });

  // Log CORS configuration
  logger.log('🌐 CORS configured for:');
  logger.log('- http://localhost:5173');
  logger.log('- http://localhost:8080');
  logger.log(
    '📋 Allowed headers: Content-Type, Authorization, Accept, Origin, X-Requested-With, Cache-Control, Pragma, Expires, If-Modified-Since, If-None-Match',
  );

  // Log Swagger documentation URL
  logger.log(
    `📚 Swagger documentation available at: http://localhost:${envs.port}/api/docs`,
  );

  // Start the application server
  await app.listen(envs.port);
  logger.log(`🚀 Application is running on: http://localhost:${envs.port}`);
}
void bootstrap();
