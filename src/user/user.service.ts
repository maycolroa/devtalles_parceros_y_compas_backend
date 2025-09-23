import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  CreateUserDto,
  LoginUserDto,
  UpdateUserDto,
  AdminCreateUserDto,
  UserFilterDto,
} from './dto';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { JwtService } from '@nestjs/jwt';

/**
 * Users Service
 * Handles all user-related operations including authentication, CRUD operations,
 * administrative functions, and Discord integration
 */
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly jwtService: JwtService,
  ) {}

  // ========================================
  // ORIGINAL METHODS (unchanged)
  // ========================================

  /**
   * Creates a new user account (public registration)
   * @param createUserDto - User data for registration
   * @returns Created user with JWT token
   * @throws BadRequestException if email already exists
   */
  async create(createUserDto: CreateUserDto) {
    try {
      const { password, ...userData } = createUserDto;

      // Check if email already exists
      const existingUser = await this.userRepository.findOne({
        where: { email: createUserDto.email },
      });

      if (existingUser) {
        throw new BadRequestException('El email ya está registrado');
      }

      // Create user with encrypted password
      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync(password, 10),
      });
      await this.userRepository.save(user);

      // Remove password from response
      delete user.password;

      return {
        ...user,
        token: this.getJwtToken({ id: user.id }),
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.handleDBError(error);
    }
  }

  /**
   * Authenticates user login
   * @param loginUserDto - Login credentials (email and password)
   * @returns User data with JWT token
   * @throws UnauthorizedException if credentials are invalid or user is inactive
   */
  async loginUser(loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;

    // Find user by email including password and all necessary fields
    const user = await this.userRepository.findOne({
      where: { email },
      select: {
        password: true,
        email: true,
        id: true,
        fullName: true,
        isActive: true,
        roles: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedException(
        'Usuario inactivo. Contacte al administrador.',
      );
    }

    // Verify password
    if (!bcrypt.compareSync(password, user.password!)) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    // Remove password from response
    delete user.password;

    return {
      ...user,
      token: this.getJwtToken({ id: user.id }),
    };
  }

  // ========================================
  // NEW ADMINISTRATIVE METHODS
  // ========================================

  /**
   * Retrieves all users with filtering and pagination
   * @param filterDto - Filter parameters (search, role, status, pagination)
   * @returns Paginated list of users with metadata
   */
  async findAll(filterDto: UserFilterDto) {
    try {
      const { search, role, isActive, page = 1, limit = 10 } = filterDto;

      const queryBuilder = this.userRepository.createQueryBuilder('user');

      // Apply filters
      if (search) {
        queryBuilder.andWhere(
          '(user.email ILIKE :search OR user.fullName ILIKE :search)',
          { search: `%${search}%` },
        );
      }

      if (role) {
        queryBuilder.andWhere(':role = ANY(user.roles)', { role });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('user.isActive = :isActive', { isActive });
      }

      // Pagination
      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // Sort by creation date (newest first)
      queryBuilder.orderBy('user.id', 'DESC');

      // Exclude passwords from results
      queryBuilder.select([
        'user.id',
        'user.email',
        'user.fullName',
        'user.isActive',
        'user.roles',
      ]);

      const [users, total] = await queryBuilder.getManyAndCount();

      return {
        users,
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      };
    } catch (error) {
      console.error('[UsersService] Error retrieving users:', error);
      throw new InternalServerErrorException(
        'Error al obtener la lista de usuarios',
      );
    }
  }

  /**
   * Retrieves a single user by ID
   * @param id - User ID
   * @returns User data without password
   * @throws NotFoundException if user doesn't exist
   */
  async findOne(id: string) {
    try {
      const user = await this.userRepository.findOne({
        where: { id },
        select: ['id', 'email', 'fullName', 'isActive', 'roles'],
      });

      if (!user) {
        throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
      }

      return user;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('[UsersService] Error retrieving user:', error);
      throw new InternalServerErrorException('Error al obtener el usuario');
    }
  }

  /**
   * Creates a user from administrative panel
   * @param adminCreateUserDto - User data provided by administrator
   * @returns Created user without password
   * @throws BadRequestException if email already exists
   */
  async createByAdmin(adminCreateUserDto: AdminCreateUserDto) {
    try {
      const { password, ...userData } = adminCreateUserDto;

      // Check if email already exists
      const existingUser = await this.userRepository.findOne({
        where: { email: adminCreateUserDto.email },
      });

      if (existingUser) {
        throw new BadRequestException('El email ya está registrado');
      }

      // Create user with admin-provided data
      const user = this.userRepository.create({
        ...userData,
        isActive:
          adminCreateUserDto.isActive !== undefined
            ? adminCreateUserDto.isActive
            : true,
        roles:
          adminCreateUserDto.roles && adminCreateUserDto.roles.length > 0
            ? adminCreateUserDto.roles
            : ['user'],
        password: bcrypt.hashSync(password, 10),
      });

      await this.userRepository.save(user);

      // Remove password from response
      delete user.password;

      return user;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.handleDBError(error);
    }
  }

  /**
   * Updates an existing user
   * @param id - User ID to update
   * @param updateUserDto - Updated user data
   * @returns Updated user data
   * @throws NotFoundException if user doesn't exist
   * @throws BadRequestException if email already exists for another user
   */
  async update(id: string, updateUserDto: UpdateUserDto) {
    try {
      // Verify user exists
      await this.findOne(id);

      // If updating email, check it doesn't already exist
      if (updateUserDto.email) {
        const existingUser = await this.userRepository.findOne({
          where: { email: updateUserDto.email },
        });

        if (existingUser && existingUser.id !== id) {
          throw new BadRequestException('El email ya está registrado');
        }
      }

      // Prepare data for update
      const updateData: any = { ...updateUserDto };

      // If password is provided, encrypt it
      if (updateUserDto.password) {
        updateData.password = bcrypt.hashSync(updateUserDto.password, 10);
      }

      // Update user
      await this.userRepository.update(id, updateData);

      // Return updated user
      return this.findOne(id);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      console.error('[UsersService] Error updating user:', error);
      throw new InternalServerErrorException('Error al actualizar el usuario');
    }
  }

  /**
   * Deletes a user (soft delete or hard delete based on preference)
   * @param id - User ID to delete
   * @returns Success message
   * @throws NotFoundException if user doesn't exist
   */
  async remove(id: string) {
    try {
      // Verify user exists
      await this.findOne(id);

      // Delete user
      const result = await this.userRepository.delete(id);

      if (result.affected === 0) {
        throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
      }

      return { message: 'Usuario eliminado correctamente' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('[UsersService] Error deleting user:', error);
      throw new InternalServerErrorException('Error al eliminar el usuario');
    }
  }

  /**
   * Toggles user status (activate/deactivate)
   * @param id - User ID
   * @param isActive - New active status
   * @returns Updated user data
   * @throws NotFoundException if user doesn't exist
   */
  async toggleStatus(id: string, isActive: boolean) {
    try {
      // Verify user exists
      await this.findOne(id);

      // Update status
      await this.userRepository.update(id, { isActive });

      // Return updated user
      return this.findOne(id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('[UsersService] Error changing user status:', error);
      throw new InternalServerErrorException(
        'Error al cambiar el estado del usuario',
      );
    }
  }

  /**
   * Checks if an email already exists (useful for frontend validations)
   * @param email - Email to check
   * @param excludeId - User ID to exclude from check (for updates)
   * @returns True if email exists, false otherwise
   */
  async checkEmailExists(email: string, excludeId?: string): Promise<boolean> {
    try {
      const queryBuilder = this.userRepository.createQueryBuilder('user');
      queryBuilder.where('user.email = :email', { email });

      if (excludeId) {
        queryBuilder.andWhere('user.id != :excludeId', { excludeId });
      }

      const count = await queryBuilder.getCount();
      return count > 0;
    } catch (error) {
      console.error('[UsersService] Error checking email:', error);
      return false;
    }
  }

  /**
   * Retrieves user statistics for dashboard
   * @returns User statistics including counts by status, roles, and recent users
   */
  async getStatistics() {
    try {
      const [total, active, inactive] = await Promise.all([
        this.userRepository.count(),
        this.userRepository.count({ where: { isActive: true } }),
        this.userRepository.count({ where: { isActive: false } }),
      ]);

      // Get role count
      const users = await this.userRepository.find({
        select: ['roles'],
      });

      const roleCount: Record<string, number> = {};
      users.forEach((user) => {
        user.roles.forEach((role) => {
          roleCount[role] = (roleCount[role] || 0) + 1;
        });
      });

      // Recent users (last 5)
      const recentUsers = await this.userRepository.find({
        order: { id: 'DESC' },
        take: 5,
        select: ['id', 'email', 'fullName', 'isActive', 'roles'],
      });

      return {
        total,
        active,
        inactive,
        roleCount,
        recentUsers,
      };
    } catch (error) {
      console.error('[UsersService] Error retrieving statistics:', error);
      throw new InternalServerErrorException('Error al obtener estadísticas');
    }
  }

  // ========================================
  // DISCORD AUTHENTICATION METHOD
  // ========================================

  /**
   * Handles Discord OAuth login
   * Creates new user account if doesn't exist, or logs in existing user
   * @param discordUser - Discord user data from OAuth
   * @returns Authentication result with token and user data
   */
  async handleDiscordLogin(discordUser: any) {
    try {
      const { discordId, username, email, avatar } = discordUser;

      // Find existing user by email or discordId
      let user = await this.userRepository.findOne({
        where: [
          { email: email },
          // If you have discordId field in your User entity, use this line:
          // { discordId: discordId }
        ],
      });

      if (user) {
        // Existing user - update Discord data if necessary
        if (!user.isActive) {
          return {
            success: false,
            message: 'Cuenta inactiva. Contacte al administrador.',
          };
        }

        // Generate JWT token
        const token = this.getJwtToken({ id: user.id });

        return {
          success: true,
          token,
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            isActive: user.isActive,
            roles: user.roles,
          },
          message: 'Login exitoso con Discord',
        };
      } else {
        // New user - create account
        if (!email) {
          return {
            success: false,
            message: 'Email requerido para crear cuenta',
          };
        }

        // Create new user with Discord data
        const newUser = this.userRepository.create({
          email: email,
          fullName: username || email.split('@')[0],
          password: '', // No password for Discord users
          isActive: true,
          roles: ['user'], // Default role
          // If you have discordId field, add:
          // discordId: discordId,
          // avatar: avatar
        });

        await this.userRepository.save(newUser);

        // Generate JWT token
        const token = this.getJwtToken({ id: newUser.id });

        return {
          success: true,
          token,
          user: {
            id: newUser.id,
            email: newUser.email,
            fullName: newUser.fullName,
            isActive: newUser.isActive,
            roles: newUser.roles,
          },
          message: 'Cuenta creada exitosamente con Discord',
        };
      }
    } catch (error) {
      console.error('Error in handleDiscordLogin:', error);
      return {
        success: false,
        message: 'Error interno del servidor',
      };
    }
  }

  // ========================================
  // PRIVATE METHODS
  // ========================================

  /**
   * Generates JWT token for authenticated user
   * @param payload - JWT payload containing user ID
   * @returns Signed JWT token
   */
  private getJwtToken(payload: JwtPayload) {
    const token = this.jwtService.sign(payload);
    return token;
  }

  /**
   * Handles database errors and transforms them into appropriate HTTP exceptions
   * @param error - Database error
   * @throws BadRequestException for duplicate key errors
   * @throws InternalServerErrorException for other database errors
   */
  private handleDBError(error: any): never {
    if (error.code === '23505') {
      throw new BadRequestException('Ya existe un registro con esos datos');
    }
    console.log(error);
    throw new InternalServerErrorException(
      'Error interno del servidor. Revise los logs',
    );
  }
}
