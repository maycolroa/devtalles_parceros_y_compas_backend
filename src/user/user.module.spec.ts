import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UserModule } from './user.module';
import { UsersService } from './user.service';
import { UsersController } from './user.controller';
import { UserEntity } from './entities/user.entity';

describe('UserModule', () => {
  let testingModule: TestingModule;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  beforeEach(async () => {
    testingModule = await Test.createTestingModule({
      imports: [
        UserModule,
        JwtModule.register({
          secret: 'test-secret',
          signOptions: { expiresIn: '1h' },
        }),
        PassportModule,
      ],
    })
      .overrideProvider(getRepositoryToken(UserEntity))
      .useValue(mockRepository)
      .compile();
  });

  describe('Module Compilation', () => {
    it('should be defined', () => {
      expect(testingModule).toBeDefined();
    });

    it('should compile successfully', () => {
      expect(testingModule).toBeInstanceOf(TestingModule);
    });
  });

  describe('Module Dependencies', () => {
    it('should provide UsersService', () => {
      const usersService = testingModule.get<UsersService>(UsersService);
      expect(usersService).toBeDefined();
      expect(usersService).toBeInstanceOf(UsersService);
    });

    it('should provide UsersController', () => {
      const usersController =
        testingModule.get<UsersController>(UsersController);
      expect(usersController).toBeDefined();
      expect(usersController).toBeInstanceOf(UsersController);
    });
  });

  describe('Module Integration', () => {
    it('should properly wire dependencies', () => {
      const usersService = testingModule.get<UsersService>(UsersService);
      const usersController =
        testingModule.get<UsersController>(UsersController);

      expect(usersService).toBeDefined();
      expect(usersController).toBeDefined();
      expect(usersController['usersService']).toBeDefined();
    });
  });

  describe('Module Exports', () => {
    it('should export UsersService', () => {
      const usersService = testingModule.get<UsersService>(UsersService);
      expect(usersService).toBeDefined();
      expect(usersService).toBeInstanceOf(UsersService);
    });
  });
});
