import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './user.controller';
import { UsersService } from './user.service';
import {
  CreateUserDto,
  LoginUserDto,
  UpdateUserDto,
  AdminCreateUserDto,
  UserFilterDto,
} from './dto';
import { UserEntity } from './entities/user.entity';
import { ForbiddenException, BadRequestException } from '@nestjs/common';

describe('user.controller.spec', () => {
  let controller: UsersController;
  let service: jest.Mocked<UsersService>;

  const mockUsersService = {
    create: jest.fn(),
    loginUser: jest.fn(),
    handleDiscordLogin: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    createByAdmin: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    toggleStatus: jest.fn(),
    checkEmailExists: jest.fn(),
    getStatistics: jest.fn(),
  };

  const mockUser: UserEntity = {
    id: 'user-uuid',
    email: 'test@example.com',
    fullName: 'Test User',
    isActive: true,
    roles: ['user'],
    password: 'hashedPassword',
  };

  const mockAdminUser: UserEntity = {
    id: 'admin-uuid',
    email: 'admin@example.com',
    fullName: 'Admin User',
    isActive: true,
    roles: ['admin', 'user'],
    password: 'hashedPassword',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get(UsersService);

    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const createUserDto: CreateUserDto = {
        email: 'test@example.com',
        password: 'ValidPass123',
        fullName: 'Test User',
      };

      const expectedResult = {
        id: 'user-uuid',
        email: 'test@example.com',
        fullName: 'Test User',
        isActive: true,
        roles: ['user'],
        token: 'jwt-token',
      };

      service.create.mockResolvedValue(expectedResult);

      const result = await controller.create(createUserDto);

      expect(service.create).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('loginUser', () => {
    it('should login user successfully', async () => {
      const loginUserDto: LoginUserDto = {
        email: 'test@example.com',
        password: 'ValidPass123',
      };

      const expectedResult = {
        id: 'user-uuid',
        email: 'test@example.com',
        fullName: 'Test User',
        isActive: true,
        roles: ['user'],
        token: 'jwt-token',
      };

      service.loginUser.mockResolvedValue(expectedResult);

      const result = await controller.loginUser(loginUserDto);

      expect(service.loginUser).toHaveBeenCalledWith(loginUserDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('testingPrivateRoute', () => {
    it('should return user information for authenticated user', () => {
      const result = controller.testingPrivateRoute(mockUser);

      expect(result).toEqual({
        message: 'Verificando usuario en consola',
        user: mockUser,
      });
    });
  });

  describe('validateToken', () => {
    it('should validate token and return user data', () => {
      const result = controller.validateToken(mockUser);

      expect(result).toEqual({
        ok: true,
        valid: true,
        user: {
          id: mockUser.id,
          email: mockUser.email,
          fullName: mockUser.fullName,
          isActive: mockUser.isActive,
          roles: mockUser.roles,
        },
      });
    });
  });

  describe('getProfile', () => {
    it('should return user profile', () => {
      const result = controller.getProfile(mockUser);

      expect(result).toEqual({
        ok: true,
        user: {
          id: mockUser.id,
          email: mockUser.email,
          fullName: mockUser.fullName,
          isActive: mockUser.isActive,
          roles: mockUser.roles,
        },
      });
    });
  });

  describe('checkEmail', () => {
    it('should check if email exists', async () => {
      service.checkEmailExists.mockResolvedValue(true);

      const result = await controller.checkEmail('test@example.com');

      expect(service.checkEmailExists).toHaveBeenCalledWith(
        'test@example.com',
        undefined,
      );
      expect(result).toEqual({ exists: true });
    });

    it('should return false for empty email', async () => {
      const result = await controller.checkEmail('');

      expect(result).toEqual({ exists: false });
      expect(service.checkEmailExists).not.toHaveBeenCalled();
    });

    it('should check email with exclusion', async () => {
      service.checkEmailExists.mockResolvedValue(false);

      const result = await controller.checkEmail(
        'test@example.com',
        'exclude-id',
      );

      expect(service.checkEmailExists).toHaveBeenCalledWith(
        'test@example.com',
        'exclude-id',
      );
      expect(result).toEqual({ exists: false });
    });
  });

  describe('getStatistics', () => {
    it('should return statistics for admin user', async () => {
      const mockStats = {
        total: 100,
        active: 80,
        inactive: 20,
        roleCount: { user: 80, admin: 20 },
        recentUsers: [],
      };

      service.getStatistics.mockResolvedValue(mockStats);

      const result = await controller.getStatistics(mockAdminUser);

      expect(service.getStatistics).toHaveBeenCalled();
      expect(result).toEqual(mockStats);
    });

    it('should throw ForbiddenException for non-admin user', async () => {
      await expect(controller.getStatistics(mockUser)).rejects.toThrow(
        new ForbiddenException('No tienes permisos para ver estadísticas'),
      );
    });
  });

  describe('findAll', () => {
    it('should return all users for admin', async () => {
      const filterDto: UserFilterDto = {
        page: 1,
        limit: 10,
      };

      const mockResponse = {
        users: [mockUser],
        total: 1,
        page: 1,
        totalPages: 1,
        limit: 10,
      };

      service.findAll.mockResolvedValue(mockResponse);

      const result = await controller.findAll(filterDto, mockAdminUser);

      expect(service.findAll).toHaveBeenCalledWith(filterDto);
      expect(result).toEqual(mockResponse);
    });

    it('should throw ForbiddenException for non-admin user', async () => {
      const filterDto: UserFilterDto = { page: 1, limit: 10 };

      await expect(controller.findAll(filterDto, mockUser)).rejects.toThrow(
        new ForbiddenException('No tienes permisos para listar usuarios'),
      );
    });
  });

  describe('createByAdmin', () => {
    it('should create user by admin', async () => {
      const adminCreateUserDto: AdminCreateUserDto = {
        email: 'new@example.com',
        password: 'ValidPass123',
        fullName: 'New User',
        isActive: true,
        roles: ['user'],
      };

      const mockResponse = {
        id: 'new-user-uuid',
        email: 'new@example.com',
        fullName: 'New User',
        isActive: true,
        roles: ['user'],
      };

      service.createByAdmin.mockResolvedValue(mockResponse);

      const result = await controller.createByAdmin(
        adminCreateUserDto,
        mockAdminUser,
      );

      expect(service.createByAdmin).toHaveBeenCalledWith(adminCreateUserDto);
      expect(result).toEqual(mockResponse);
    });

    it('should throw ForbiddenException for non-admin user', async () => {
      const adminCreateUserDto: AdminCreateUserDto = {
        email: 'new@example.com',
        password: 'ValidPass123',
        fullName: 'New User',
      };

      await expect(
        controller.createByAdmin(adminCreateUserDto, mockUser),
      ).rejects.toThrow(
        new ForbiddenException('No tienes permisos para crear usuarios'),
      );
    });
  });

  describe('findOne', () => {
    it('should return user by id for admin', async () => {
      service.findOne.mockResolvedValue(mockUser);

      const result = await controller.findOne('user-uuid', mockAdminUser);

      expect(service.findOne).toHaveBeenCalledWith('user-uuid');
      expect(result).toEqual(mockUser);
    });

    it('should return own profile for regular user', async () => {
      service.findOne.mockResolvedValue(mockUser);

      const result = await controller.findOne(mockUser.id, mockUser);

      expect(service.findOne).toHaveBeenCalledWith(mockUser.id);
      expect(result).toEqual(mockUser);
    });

    it('should throw ForbiddenException when regular user tries to access other user', async () => {
      await expect(
        controller.findOne('other-user-id', mockUser),
      ).rejects.toThrow(
        new ForbiddenException('No tienes permisos para ver este usuario'),
      );
    });
  });

  describe('update', () => {
    it('should update user for admin', async () => {
      const updateUserDto: UpdateUserDto = {
        fullName: 'Updated Name',
      };

      const updatedUser = { ...mockUser, fullName: 'Updated Name' };
      service.update.mockResolvedValue(updatedUser);

      const result = await controller.update(
        'user-uuid',
        updateUserDto,
        mockAdminUser,
      );

      expect(service.update).toHaveBeenCalledWith('user-uuid', updateUserDto);
      expect(result).toEqual(updatedUser);
    });

    it('should update own profile for regular user', async () => {
      const updateUserDto: UpdateUserDto = {
        fullName: 'Updated Name',
      };

      const updatedUser = { ...mockUser, fullName: 'Updated Name' };
      service.update.mockResolvedValue(updatedUser);

      const result = await controller.update(
        mockUser.id,
        updateUserDto,
        mockUser,
      );

      expect(service.update).toHaveBeenCalledWith(mockUser.id, updateUserDto);
      expect(result).toEqual(updatedUser);
    });

    it('should remove roles from update if user is not admin', async () => {
      const updateUserDto: UpdateUserDto = {
        fullName: 'Updated Name',
        roles: ['admin'], // Regular user trying to change roles
      };

      const expectedUpdateDto = { fullName: 'Updated Name' };
      const updatedUser = { ...mockUser, fullName: 'Updated Name' };
      service.update.mockResolvedValue(updatedUser);

      const result = await controller.update(
        mockUser.id,
        updateUserDto,
        mockUser,
      );

      expect(service.update).toHaveBeenCalledWith(
        mockUser.id,
        expectedUpdateDto,
      );
      expect(result).toEqual(updatedUser);
    });

    it('should throw ForbiddenException when regular user tries to update other user', async () => {
      const updateUserDto: UpdateUserDto = { fullName: 'Updated Name' };

      await expect(
        controller.update('other-user-id', updateUserDto, mockUser),
      ).rejects.toThrow(
        new ForbiddenException(
          'No tienes permisos para actualizar este usuario',
        ),
      );
    });
  });

  describe('remove', () => {
    it('should remove user for admin', async () => {
      const mockResponse = { message: 'Usuario eliminado correctamente' };
      service.remove.mockResolvedValue(mockResponse);

      const result = await controller.remove('user-uuid', mockAdminUser);

      expect(service.remove).toHaveBeenCalledWith('user-uuid');
      expect(result).toEqual(mockResponse);
    });

    it('should throw ForbiddenException for non-admin user', async () => {
      await expect(controller.remove('user-uuid', mockUser)).rejects.toThrow(
        new ForbiddenException('No tienes permisos para eliminar usuarios'),
      );
    });

    it('should throw BadRequestException when admin tries to delete themselves', async () => {
      await expect(
        controller.remove(mockAdminUser.id, mockAdminUser),
      ).rejects.toThrow(
        new BadRequestException('No puedes eliminar tu propia cuenta'),
      );
    });
  });

  describe('toggleStatus', () => {
    it('should toggle user status for admin', async () => {
      const updatedUser = { ...mockUser, isActive: false };
      service.toggleStatus.mockResolvedValue(updatedUser);

      const result = await controller.toggleStatus(
        'user-uuid',
        false,
        mockAdminUser,
      );

      expect(service.toggleStatus).toHaveBeenCalledWith('user-uuid', false);
      expect(result).toEqual(updatedUser);
    });

    it('should throw ForbiddenException for non-admin user', async () => {
      await expect(
        controller.toggleStatus('user-uuid', false, mockUser),
      ).rejects.toThrow(
        new ForbiddenException(
          'No tienes permisos para cambiar estados de usuario',
        ),
      );
    });

    it('should throw BadRequestException when admin tries to deactivate themselves', async () => {
      await expect(
        controller.toggleStatus(mockAdminUser.id, false, mockAdminUser),
      ).rejects.toThrow(
        new BadRequestException('No puedes desactivar tu propia cuenta'),
      );
    });
  });

  describe('updateProfile', () => {
    it('should update user profile excluding restricted fields', async () => {
      const updateUserDto: UpdateUserDto = {
        fullName: 'Updated Name',
        email: 'updated@example.com',
        roles: ['admin'], // This should be excluded
        isActive: false, // This should be excluded
      };

      const expectedUpdateDto = {
        fullName: 'Updated Name',
        email: 'updated@example.com',
      };

      const updatedUser = {
        ...mockUser,
        fullName: 'Updated Name',
        email: 'updated@example.com',
      };
      service.update.mockResolvedValue(updatedUser);

      const result = await controller.updateProfile(updateUserDto, mockUser);

      expect(service.update).toHaveBeenCalledWith(
        mockUser.id,
        expectedUpdateDto,
      );
      expect(result).toEqual(updatedUser);
    });
  });

  describe('changePassword', () => {
    it('should change user password', async () => {
      const newPassword = 'NewValidPass123';
      const updatedUser = { ...mockUser };
      service.update.mockResolvedValue(updatedUser);

      const result = await controller.changePassword(newPassword, mockUser);

      expect(service.update).toHaveBeenCalledWith(mockUser.id, {
        password: newPassword,
      });
      expect(result).toEqual(updatedUser);
    });
  });

  describe('discordCallback', () => {
    it('should handle successful discord login', async () => {
      const mockReq = {
        user: {
          discordId: 'discord123',
          username: 'testuser',
          email: 'test@example.com',
          avatar: 'avatar.png',
        },
      };

      const mockRes = {
        redirect: jest.fn(),
      };

      const mockResult = {
        success: true,
        token: 'jwt-token',
        user: mockUser,
      };

      service.handleDiscordLogin.mockResolvedValue(mockResult);

      await controller.discordCallback(mockReq, mockRes as any);

      expect(service.handleDiscordLogin).toHaveBeenCalledWith(mockReq.user);
      expect(mockRes.redirect).toHaveBeenCalledWith(
        expect.stringContaining('http://localhost:5173/auth/discord/success'),
      );
    });

    it('should handle discord login error', async () => {
      const mockReq = {
        user: {
          discordId: 'discord123',
          username: 'testuser',
          email: 'test@example.com',
        },
      };

      const mockRes = {
        redirect: jest.fn(),
      };

      const mockResult = {
        success: false,
        message: 'Error en login',
      };

      service.handleDiscordLogin.mockResolvedValue(mockResult);

      await controller.discordCallback(mockReq, mockRes as any);

      expect(mockRes.redirect).toHaveBeenCalledWith(
        expect.stringContaining('http://localhost:5173/auth/discord/error'),
      );
    });

    it('should handle unexpected error in discord callback', async () => {
      const mockReq = {
        user: {
          discordId: 'discord123',
          username: 'testuser',
          email: 'test@example.com',
        },
      };

      const mockRes = {
        redirect: jest.fn(),
      };

      service.handleDiscordLogin.mockRejectedValue(new Error('Database error'));

      await controller.discordCallback(mockReq, mockRes as any);

      expect(mockRes.redirect).toHaveBeenCalledWith(
        expect.stringContaining('http://localhost:5173/auth/discord/error'),
      );
    });
  });
});
