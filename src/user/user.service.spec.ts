import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';

// Mock bcrypt module
const bcrypt = {
  hashSync: jest.fn(),
  compareSync: jest.fn(),
};

jest.mock('bcrypt', () => bcrypt);

import { UsersService } from './user.service';
import { UserEntity } from './entities/user.entity';
import {
  CreateUserDto,
  LoginUserDto,
  UpdateUserDto,
  AdminCreateUserDto,
  UserFilterDto,
} from './dto';
import {
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';

describe('user.service.spec', () => {
  let service: UsersService;
  let repository: jest.Mocked<Repository<UserEntity>>;
  let jwtService: jest.Mocked<JwtService>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    count: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: mockRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get(getRepositoryToken(UserEntity));
    jwtService = module.get(JwtService);

    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createUserDto: CreateUserDto = {
      email: 'test@example.com',
      password: 'ValidPass123',
      fullName: 'Test User',
    };

    it('should create a user successfully', async () => {
      const hashedPassword = 'hashedPassword123';
      bcrypt.hashSync.mockReturnValue(hashedPassword);

      repository.findOne.mockResolvedValue(null); // Email doesn't exist
      repository.create.mockReturnValue({
        id: 'user-uuid',
        email: createUserDto.email,
        fullName: createUserDto.fullName,
        password: hashedPassword,
        isActive: true,
        roles: ['user'],
      } as UserEntity);
      repository.save.mockResolvedValue({
        id: 'user-uuid',
        email: createUserDto.email,
        fullName: createUserDto.fullName,
        password: hashedPassword,
        isActive: true,
        roles: ['user'],
      } as UserEntity);
      jwtService.sign.mockReturnValue('jwt-token');

      const result = await service.create(createUserDto);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { email: createUserDto.email },
      });
      expect(repository.create).toHaveBeenCalledWith({
        email: createUserDto.email,
        fullName: createUserDto.fullName,
        password: hashedPassword,
      });
      expect(result.token).toBe('jwt-token');
      expect(result.password).toBeUndefined();
    });

    it('should throw BadRequestException if email already exists', async () => {
      repository.findOne.mockResolvedValue({
        id: 'existing-user',
        email: createUserDto.email,
      } as UserEntity);

      await expect(service.create(createUserDto)).rejects.toThrow(
        new BadRequestException('El email ya está registrado'),
      );
    });
  });

  describe('loginUser', () => {
    const loginUserDto: LoginUserDto = {
      email: 'test@example.com',
      password: 'ValidPass123',
    };

    it('should login user successfully', async () => {
      const hashedPassword = 'hashedPassword123';
      const mockUser = {
        id: 'user-uuid',
        email: loginUserDto.email,
        password: hashedPassword,
        fullName: 'Test User',
        isActive: true,
        roles: ['user'],
      } as UserEntity;

      repository.findOne.mockResolvedValue(mockUser);
      bcrypt.compareSync.mockReturnValue(true);
      jwtService.sign.mockReturnValue('jwt-token');

      const result = await service.loginUser(loginUserDto);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { email: loginUserDto.email },
        select: {
          password: true,
          email: true,
          id: true,
          fullName: true,
          isActive: true,
          roles: true,
        },
      });
      expect(result.token).toBe('jwt-token');
      expect(result.password).toBeUndefined();
    });

    it('should throw UnauthorizedException if user not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.loginUser(loginUserDto)).rejects.toThrow(
        new UnauthorizedException('Usuario o contraseña incorrectos'),
      );
    });

    it('should throw UnauthorizedException if user is inactive', async () => {
      const mockUser = {
        id: 'user-uuid',
        email: loginUserDto.email,
        password: 'hashedPassword123',
        fullName: 'Test User',
        isActive: false,
        roles: ['user'],
      } as UserEntity;

      repository.findOne.mockResolvedValue(mockUser);

      await expect(service.loginUser(loginUserDto)).rejects.toThrow(
        new UnauthorizedException(
          'Usuario inactivo. Contacte al administrador.',
        ),
      );
    });

    it('should throw UnauthorizedException if password is incorrect', async () => {
      const mockUser = {
        id: 'user-uuid',
        email: loginUserDto.email,
        password: 'hashedPassword123',
        fullName: 'Test User',
        isActive: true,
        roles: ['user'],
      } as UserEntity;

      repository.findOne.mockResolvedValue(mockUser);
      bcrypt.compareSync.mockReturnValue(false);

      await expect(service.loginUser(loginUserDto)).rejects.toThrow(
        new UnauthorizedException('Usuario o contraseña incorrectos'),
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated users with filters', async () => {
      const filterDto: UserFilterDto = {
        search: 'test',
        role: 'admin',
        isActive: true,
        page: 1,
        limit: 10,
      };

      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([
          [
            {
              id: 'user1',
              email: 'test1@example.com',
              fullName: 'Test User 1',
            },
            {
              id: 'user2',
              email: 'test2@example.com',
              fullName: 'Test User 2',
            },
          ],
          2,
        ]),
      };

      repository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.findAll(filterDto);

      expect(result.users).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
      expect(result.totalPages).toBe(1);
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledTimes(3);
    });
  });

  describe('findOne', () => {
    it('should return user by id', async () => {
      const userId = 'user-uuid';
      const mockUser = {
        id: userId,
        email: 'test@example.com',
        fullName: 'Test User',
        isActive: true,
        roles: ['user'],
      } as UserEntity;

      repository.findOne.mockResolvedValue(mockUser);

      const result = await service.findOne(userId);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: userId },
        select: ['id', 'email', 'fullName', 'isActive', 'roles'],
      });
      expect(result).toEqual(mockUser);
    });

    it('should throw NotFoundException if user not found', async () => {
      const userId = 'non-existent-user';
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne(userId)).rejects.toThrow(
        new NotFoundException(`Usuario con ID ${userId} no encontrado`),
      );
    });
  });

  describe('createByAdmin', () => {
    it('should create user by admin successfully', async () => {
      const adminCreateUserDto: AdminCreateUserDto = {
        email: 'admin@example.com',
        password: 'AdminPass123',
        fullName: 'Admin User',
        isActive: true,
        roles: ['admin', 'user'],
      };

      const hashedPassword = 'hashedPassword123';
      bcrypt.hashSync.mockReturnValue(hashedPassword);

      repository.findOne.mockResolvedValue(null); // Email doesn't exist
      repository.create.mockReturnValue({
        id: 'admin-uuid',
        email: adminCreateUserDto.email,
        fullName: adminCreateUserDto.fullName,
        password: hashedPassword,
        isActive: true,
        roles: ['admin', 'user'],
      } as UserEntity);
      repository.save.mockResolvedValue({
        id: 'admin-uuid',
        email: adminCreateUserDto.email,
        fullName: adminCreateUserDto.fullName,
        password: hashedPassword,
        isActive: true,
        roles: ['admin', 'user'],
      } as UserEntity);

      const result = await service.createByAdmin(adminCreateUserDto);

      expect(result.password).toBeUndefined();
      expect(result.isActive).toBe(true);
      expect(result.roles).toEqual(['admin', 'user']);
    });
  });

  describe('update', () => {
    it('should update user successfully', async () => {
      const userId = 'user-uuid';
      const updateUserDto: UpdateUserDto = {
        fullName: 'Updated Name',
        email: 'updated@example.com',
      };

      const mockUser = {
        id: userId,
        email: 'old@example.com',
        fullName: 'Old Name',
        isActive: true,
        roles: ['user'],
      } as UserEntity;

      repository.findOne
        .mockResolvedValueOnce(mockUser) // findOne call in update method
        .mockResolvedValueOnce(null) // email check
        .mockResolvedValueOnce({
          // final findOne call
          ...mockUser,
          ...updateUserDto,
        } as UserEntity);

      repository.update.mockResolvedValue({ affected: 1 } as any);

      const result = await service.update(userId, updateUserDto);

      expect(repository.update).toHaveBeenCalledWith(userId, updateUserDto);
      expect(result.fullName).toBe('Updated Name');
    });

    it('should throw BadRequestException if email already exists for another user', async () => {
      const userId = 'user-uuid';
      const updateUserDto: UpdateUserDto = {
        email: 'existing@example.com',
      };

      repository.findOne
        .mockResolvedValueOnce({ id: userId } as UserEntity) // findOne call in update method
        .mockResolvedValueOnce({ id: 'other-user' } as UserEntity); // email check shows different user

      await expect(service.update(userId, updateUserDto)).rejects.toThrow(
        new BadRequestException('El email ya está registrado'),
      );
    });
  });

  describe('remove', () => {
    it('should remove user successfully', async () => {
      const userId = 'user-uuid';

      repository.findOne.mockResolvedValue({ id: userId } as UserEntity);
      repository.delete.mockResolvedValue({ affected: 1 } as any);

      const result = await service.remove(userId);

      expect(repository.delete).toHaveBeenCalledWith(userId);
      expect(result.message).toBe('Usuario eliminado correctamente');
    });
  });

  describe('toggleStatus', () => {
    it('should toggle user status successfully', async () => {
      const userId = 'user-uuid';
      const isActive = false;

      const mockUser = {
        id: userId,
        email: 'test@example.com',
        fullName: 'Test User',
        isActive: false,
        roles: ['user'],
      } as UserEntity;

      repository.findOne
        .mockResolvedValueOnce({ id: userId } as UserEntity) // findOne call in toggleStatus
        .mockResolvedValueOnce(mockUser); // final findOne call

      repository.update.mockResolvedValue({ affected: 1 } as any);

      const result = await service.toggleStatus(userId, isActive);

      expect(repository.update).toHaveBeenCalledWith(userId, { isActive });
      expect(result.isActive).toBe(false);
    });
  });

  describe('checkEmailExists', () => {
    it('should return true if email exists', async () => {
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(1),
      };

      repository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.checkEmailExists('test@example.com');

      expect(result).toBe(true);
    });

    it('should return false if email does not exist', async () => {
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(0),
      };

      repository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.checkEmailExists('nonexistent@example.com');

      expect(result).toBe(false);
    });
  });

  describe('getStatistics', () => {
    it('should return user statistics', async () => {
      repository.count
        .mockResolvedValueOnce(100) // total
        .mockResolvedValueOnce(80) // active
        .mockResolvedValueOnce(20); // inactive

      repository.find
        .mockResolvedValueOnce([
          { roles: ['user'] },
          { roles: ['admin', 'user'] },
          { roles: ['user'] },
        ] as UserEntity[]) // for role count
        .mockResolvedValueOnce([
          // recent users
          { id: 'user1', email: 'user1@example.com', fullName: 'User 1' },
        ] as UserEntity[]);

      const result = await service.getStatistics();

      expect(result.total).toBe(100);
      expect(result.active).toBe(80);
      expect(result.inactive).toBe(20);
      expect(result.roleCount.user).toBe(3);
      expect(result.roleCount.admin).toBe(1);
      expect(result.recentUsers).toHaveLength(1);
    });
  });

  describe('handleDiscordLogin', () => {
    it('should login existing discord user', async () => {
      const discordUser = {
        discordId: 'discord123',
        username: 'testuser',
        email: 'test@example.com',
        avatar: 'avatar.png',
      };

      const mockUser = {
        id: 'user-uuid',
        email: 'test@example.com',
        fullName: 'Test User',
        isActive: true,
        roles: ['user'],
      } as UserEntity;

      repository.findOne.mockResolvedValue(mockUser);
      jwtService.sign.mockReturnValue('jwt-token');

      const result = await service.handleDiscordLogin(discordUser);

      expect(result.success).toBe(true);
      expect(result.token).toBe('jwt-token');
      expect(result.message).toBe('Login exitoso con Discord');
    });

    it('should create new user from discord', async () => {
      const discordUser = {
        discordId: 'discord123',
        username: 'newuser',
        email: 'new@example.com',
        avatar: 'avatar.png',
      };

      repository.findOne.mockResolvedValue(null); // User doesn't exist
      repository.create.mockReturnValue({
        id: 'new-user-uuid',
        email: 'new@example.com',
        fullName: 'newuser',
        password: '',
        isActive: true,
        roles: ['user'],
      } as UserEntity);
      repository.save.mockResolvedValue({
        id: 'new-user-uuid',
        email: 'new@example.com',
        fullName: 'newuser',
        password: '',
        isActive: true,
        roles: ['user'],
      } as UserEntity);
      jwtService.sign.mockReturnValue('jwt-token');

      const result = await service.handleDiscordLogin(discordUser);

      expect(result.success).toBe(true);
      expect(result.token).toBe('jwt-token');
      expect(result.message).toBe('Cuenta creada exitosamente con Discord');
    });

    it('should return error if user is inactive', async () => {
      const discordUser = {
        discordId: 'discord123',
        username: 'testuser',
        email: 'test@example.com',
        avatar: 'avatar.png',
      };

      const mockUser = {
        id: 'user-uuid',
        email: 'test@example.com',
        fullName: 'Test User',
        isActive: false,
        roles: ['user'],
      } as UserEntity;

      repository.findOne.mockResolvedValue(mockUser);

      const result = await service.handleDiscordLogin(discordUser);

      expect(result.success).toBe(false);
      expect(result.message).toBe(
        'Cuenta inactiva. Contacte al administrador.',
      );
    });
  });
});
