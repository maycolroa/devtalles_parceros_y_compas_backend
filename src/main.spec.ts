import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { Logger } from '@nestjs/common/services/logger.service';

import { AppModule } from './app.module';
import { bootstrap } from './main';

// Mock del Logger
jest.mock('@nestjs/common/services/logger.service', () => ({
  Logger: jest.fn().mockImplementation(() => ({
    log: jest.fn(),
  })),
}));

// Mock de las variables de entorno
jest.mock('./configs', () => ({
  envs: {
    port: 3000,
    nodeEnv: 'test',
    jwt: {
      secret: 'test-secret',
      expiresIn: '2h',
    },
    discord: {
      clientId: 'test-client-id',
      clientSecret: 'test-client-secret',
      callbackUrl: 'http://localhost:3000/auth/discord/callback',
    },
    db: {
      host: 'localhost',
      port: 5432,
      username: 'test',
      password: 'test',
      database: 'test_db',
      url: 'postgresql://test:test@localhost:5432/test_db',
    },
  },
}));

jest.mock('@nestjs/core', () => ({
  NestFactory: {
    create: jest.fn().mockResolvedValue({
      enableCors: jest.fn(),
      useGlobalPipes: jest.fn(),
      listen: jest.fn(),
    }),
  },
}));

describe('main.spec', () => {
  let mockApp: {
    enableCors: jest.Mock;
    useGlobalPipes: jest.Mock;
    listen: jest.Mock;
  };

  beforeEach(() => {
    mockApp = {
      enableCors: jest.fn(),
      useGlobalPipes: jest.fn(),
      listen: jest.fn(),
    };

    (NestFactory.create as jest.Mock).mockResolvedValue(mockApp);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create application', async () => {
    await bootstrap();

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(NestFactory.create).toHaveBeenCalledWith(AppModule);
  });

  it('should enable CORS with proper configuration', async () => {
    await bootstrap();

    expect(mockApp.enableCors).toHaveBeenCalledWith({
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
  });

  it('should use global pipes with proper validation options', async () => {
    await bootstrap();

    expect(mockApp.useGlobalPipes).toHaveBeenCalledWith(
      expect.objectContaining({
        validatorOptions: expect.objectContaining({
          whitelist: true,
          forbidNonWhitelisted: true,
        }),
      }),
    );
  });

  it('should listen on configured port', async () => {
    await bootstrap();

    expect(mockApp.listen).toHaveBeenCalledWith(3000);
  });

  it('should use ValidationPipe instance', async () => {
    await bootstrap();

    const [[validationPipeInstance]] = mockApp.useGlobalPipes.mock.calls;
    expect(validationPipeInstance).toBeInstanceOf(ValidationPipe);
  });

  it('should create Logger instance', async () => {
    await bootstrap();

    expect(Logger).toHaveBeenCalledWith('Bootstrap');
  });
});
