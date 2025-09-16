import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common/services/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');
  app.enableCors({
    origin: [
      'http://localhost:5173', // URL de tu frontend Vue.js (desarrollo con Vite)
      'http://localhost:8080', // URL de tu frontend Vue.js (Docker)
      'https://siniestros-frontend.wonderfulforest-8ce3582b.brazilsouth.azurecontainerapps.io', // URL de Azure Frontend
      // Permitir también wildcards para subdominios de Azure (opcional)
      /https:\/\/.*\.wonderfulforest-8ce3582b\.brazilsouth\.azurecontainerapps\.io$/,
      '*', // ← SOLO PARA TESTING - NUNCA EN PRODUCCIÓN
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'Origin',
      'X-Requested-With',
      'Cache-Control', // ← AGREGADO: Para resolver el error actual
      'Pragma', // ← AGREGADO: Header de cache relacionado
      'Expires', // ← AGREGADO: Header de cache relacionado
      'If-Modified-Since', // ← AGREGADO: Header de cache relacionado
      'If-None-Match', // ← AGREGADO: Header de cache relacionado
      'X-HTTP-Method-Override', // ← AGREGADO: Para métodos HTTP override
      'Access-Control-Allow-Origin', // ← AGREGADO: Header CORS adicional
    ],
    credentials: true, // Habilita el intercambio de cookies entre dominios
    optionsSuccessStatus: 200, // ← AGREGADO: Para compatibilidad con navegadores antiguos
  });

  // Log para debugging CORS
  logger.log('🌐 CORS configurado para:');
  logger.log('- http://localhost:5173');
  logger.log('- http://localhost:8080');
  logger.log(
    '- https://siniestros-frontend.wonderfulforest-8ce3582b.brazilsouth.azurecontainerapps.io',
  );
  logger.log(
    '📋 Headers permitidos: Content-Type, Authorization, Accept, Origin, X-Requested-With, Cache-Control, Pragma, Expires, If-Modified-Since, If-None-Match',
  );
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
