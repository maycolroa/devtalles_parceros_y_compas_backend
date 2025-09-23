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
    .setTitle('DevTalles Blog API')
    .setDescription(
      `
      # DevTalles Blog Platform API
      
      A comprehensive blog management system built with NestJS, featuring user authentication, content management, and real-time interactions.
      
      ## 🚀 Features
      
      ### 📝 Content Management
      - **Blog Posts**: Create, edit, publish, and manage blog articles
      - **Categories**: Organize content with hierarchical categories
      - **Rich Content**: Support for markdown, HTML, and featured images
      - **Draft System**: Save drafts and publish when ready
      
      ### 👥 User System
      - **Authentication**: JWT-based secure authentication
      - **User Profiles**: Complete user management system
      - **Role-Based Access**: Authors, editors, and administrators
      - **Discord OAuth**: Social login integration
      
      ### 💬 Community Features
      - **Comments**: Interactive comment system on posts
      - **Likes**: Post appreciation system (authenticated & anonymous)
      - **Real-time Updates**: GraphQL subscriptions for live interactions
      
      ### 📊 Analytics & Management
      - **View Tracking**: Monitor post performance
      - **User Statistics**: Comprehensive dashboard analytics
      - **Content Moderation**: Admin tools for content management
      
      ## 🔐 Authentication
      
      Most endpoints require JWT authentication. Include the token in the Authorization header:
      
      \`\`\`
      Authorization: Bearer <your-jwt-token>
      \`\`\`
      
      ### Getting Started
      
      1. **Register**: Create an account via \`POST /users/register\`
      2. **Login**: Authenticate via \`POST /users/login\`
      3. **Start Creating**: Begin publishing your content
      
      ## 📚 Content Workflow
      
      1. **Create Categories**: Organize your content structure
      2. **Write Posts**: Create engaging blog content
      3. **Manage Publishing**: Control when content goes live
      4. **Engage Community**: Interact with readers through comments
      
      ## 🌐 API Endpoints
      
      - **Posts**: Complete CRUD operations for blog content
      - **Categories**: Content organization and management
      - **Comments**: Community interaction features
      - **Users**: Authentication and profile management
      - **Likes**: Content appreciation system
      
      ## 📱 Integration Ready
      
      This API is designed to power:
      - Web applications (React, Vue, Angular)
      - Mobile applications (React Native, Flutter)
      - Static site generators (Next.js, Nuxt.js)
      - Content management dashboards
      
      Built with ❤️ for the DevTalles community
    `,
    )
    .setVersion('1.0.0')
    .setContact('DevTalles Team', 'https://devtalles.com', 'info@devtalles.com')
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token (get it from login endpoint)',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Users', 'User authentication and profile management')
    .addTag('Blog Posts', 'Blog content management and publishing')
    .addTag('Dashboard', 'Analytics and statistics for blog administration')
    .addTag('Seed', 'Database seeding and initial data setup')
    .addServer('http://localhost:3000', 'Development server')
    .addServer('https://api.devtalles-blog.com', 'Production server')
    .addServer('https://staging-api.devtalles-blog.com', 'Staging server')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'DevTalles Blog API Documentation',
    customfavIcon: 'https://devtalles.com/favicon.ico',
    customCss: `
      .swagger-ui .topbar { 
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }
      .swagger-ui .info .title { 
        color: #2c3e50;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      }
      .swagger-ui .info .description p {
        margin: 0.5rem 0;
        line-height: 1.6;
      }
      .swagger-ui .info .description h2 {
        color: #3498db;
        border-bottom: 2px solid #3498db;
        padding-bottom: 0.5rem;
        margin-top: 2rem;
      }
      .swagger-ui .info .description h3 {
        color: #2980b9;
        margin-top: 1.5rem;
      }
      .swagger-ui .scheme-container {
        background: #f8f9fa;
        border: 1px solid #dee2e6;
        border-radius: 0.5rem;
        padding: 1rem;
        margin: 1rem 0;
      }
      .swagger-ui .auth-wrapper {
        padding: 1rem;
        background: #e8f4fd;
        border: 1px solid #3498db;
        border-radius: 0.5rem;
        margin: 1rem 0;
      }
    `,
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      defaultModelsExpandDepth: 1,
      docExpansion: 'none',
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      tryItOutEnabled: true,
    },
  });

  // Log CORS configuration
  logger.log('🌐 CORS configured for:');
  logger.log('- http://localhost:5173 (Frontend)');
  logger.log('- http://localhost:8080 (Alternative Frontend)');
  logger.log('- All origins enabled for development');

  // Log Swagger documentation URL
  logger.log(
    `📚 API Documentation available at: http://localhost:${envs.port}/api/docs`,
  );

  // Start the application server
  await app.listen(envs.port);
  logger.log(`🚀 DevTalles Blog API running on: http://localhost:${envs.port}`);
  logger.log(`📝 Ready to manage your blog content!`);
}
void bootstrap();
