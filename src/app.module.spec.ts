import { AppModule } from './app.module';

// Mock completo de todas las dependencias externas
jest.mock('./configs', () => ({
  envs: {
    nodeEnv: 'development',
    port: 3000,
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
  PRODUCTION: 'production',
  DEVELOPMENT: 'development',
}));

describe('app.module.spec', () => {
  let appModule: AppModule;

  beforeEach(() => {
    appModule = new AppModule();
  });

  it('should be defined', () => {
    expect(appModule).toBeDefined();
  });

  it('should have onModuleInit method', () => {
    expect(typeof appModule.onModuleInit).toBe('function');
  });

  it('should initialize module with logger without throwing', () => {
    // Test onModuleInit method doesn't throw
    expect(() => appModule.onModuleInit()).not.toThrow();
  });
});
