import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

import {
  CreateUserDto,
  LoginUserDto,
  UpdateUserDto,
  AdminCreateUserDto,
  UserFilterDto,
} from './dto';
import { UserEntity } from './entities/user.entity';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly jwtService: JwtService,
  ) {}

  // ========================================
  // MÉTODOS ORIGINALES (sin cambios)
  // ========================================

  // Función original para crear usuarios (registro público)
  async create(createUserDto: CreateUserDto) {
    try {
      const { password, ...userData } = createUserDto;

      // Verificar si el email ya existe
      const existingUser = await this.userRepository.findOne({
        where: { email: createUserDto.email },
      });

      if (existingUser) {
        throw new BadRequestException('El email ya está registrado');
      }

      // Crear usuario con contraseña encriptada
      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync(password, 10),
      });
      await this.userRepository.save(user);

      // Eliminar contraseña de la respuesta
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

  // Función original para iniciar sesión
  async loginUser(loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;

    // Buscar usuario por email incluyendo la contraseña y todos los campos necesarios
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

    // Verificar si el usuario está activo
    if (!user.isActive) {
      throw new UnauthorizedException(
        'Usuario inactivo. Contacte al administrador.',
      );
    }

    // Verificar contraseña
    if (!bcrypt.compareSync(password, user.password!)) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    // Eliminar contraseña de la respuesta
    delete user.password;

    return {
      ...user,
      token: this.getJwtToken({ id: user.id }),
    };
  }

  // ========================================
  // NUEVOS MÉTODOS ADMINISTRATIVOS
  // ========================================

  // Obtener todos los usuarios con filtros y paginación
  async findAll(filterDto: UserFilterDto) {
    try {
      const { search, role, isActive, page = 1, limit = 10 } = filterDto;

      const queryBuilder = this.userRepository.createQueryBuilder('user');

      // Aplicar filtros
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

      // Paginación
      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // Ordenamiento por fecha de creación (más recientes primero)
      queryBuilder.orderBy('user.id', 'DESC');

      // Excluir contraseñas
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
      console.error('[UsersService] Error al obtener usuarios:', error);
      throw new InternalServerErrorException(
        'Error al obtener la lista de usuarios',
      );
    }
  }

  // Obtener usuario por ID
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
      console.error('[UsersService] Error al obtener usuario:', error);
      throw new InternalServerErrorException('Error al obtener el usuario');
    }
  }

  // Crear usuario desde panel administrativo
  async createByAdmin(adminCreateUserDto: AdminCreateUserDto) {
    try {
      const { password, ...userData } = adminCreateUserDto;

      // Verificar si el email ya existe
      const existingUser = await this.userRepository.findOne({
        where: { email: adminCreateUserDto.email },
      });

      if (existingUser) {
        throw new BadRequestException('El email ya está registrado');
      }

      // Crear usuario con datos proporcionados por admin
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

      // Eliminar contraseña de la respuesta
      delete user.password;

      return user;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.handleDBError(error);
    }
  }

  // Actualizar usuario
  async update(id: string, updateUserDto: UpdateUserDto) {
    try {
      // Verificar que el usuario existe
      await this.findOne(id);

      // Si se está actualizando el email, verificar que no exista
      if (updateUserDto.email) {
        const existingUser = await this.userRepository.findOne({
          where: { email: updateUserDto.email },
        });

        if (existingUser && existingUser.id !== id) {
          throw new BadRequestException('El email ya está registrado');
        }
      }

      // Preparar datos para actualizar
      const updateData: any = { ...updateUserDto };

      // Si se proporciona contraseña, encriptarla
      if (updateUserDto.password) {
        updateData.password = bcrypt.hashSync(updateUserDto.password, 10);
      }

      // Actualizar usuario
      await this.userRepository.update(id, updateData);

      // Retornar usuario actualizado
      return this.findOne(id);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      console.error('[UsersService] Error al actualizar usuario:', error);
      throw new InternalServerErrorException('Error al actualizar el usuario');
    }
  }

  // Eliminar usuario (soft delete o hard delete según prefieras)
  async remove(id: string) {
    try {
      // Verificar que el usuario existe
      await this.findOne(id);

      // Eliminar usuario
      const result = await this.userRepository.delete(id);

      if (result.affected === 0) {
        throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
      }

      return { message: 'Usuario eliminado correctamente' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('[UsersService] Error al eliminar usuario:', error);
      throw new InternalServerErrorException('Error al eliminar el usuario');
    }
  }

  // Cambiar estado del usuario (activar/desactivar)
  async toggleStatus(id: string, isActive: boolean) {
    try {
      // Verificar que el usuario existe
      await this.findOne(id);

      // Actualizar estado
      await this.userRepository.update(id, { isActive });

      // Retornar usuario actualizado
      return this.findOne(id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error(
        '[UsersService] Error al cambiar estado del usuario:',
        error,
      );
      throw new InternalServerErrorException(
        'Error al cambiar el estado del usuario',
      );
    }
  }

  // Verificar si un email ya existe (útil para validaciones en frontend)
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
      console.error('[UsersService] Error al verificar email:', error);
      return false;
    }
  }

  // Obtener estadísticas de usuarios
  async getStatistics() {
    try {
      const [total, active, inactive] = await Promise.all([
        this.userRepository.count(),
        this.userRepository.count({ where: { isActive: true } }),
        this.userRepository.count({ where: { isActive: false } }),
      ]);

      // Obtener conteo por roles
      const users = await this.userRepository.find({
        select: ['roles'],
      });

      const roleCount: Record<string, number> = {};
      users.forEach((user) => {
        user.roles.forEach((role) => {
          roleCount[role] = (roleCount[role] || 0) + 1;
        });
      });

      // Usuarios recientes (últimos 5)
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
      console.error('[UsersService] Error al obtener estadísticas:', error);
      throw new InternalServerErrorException('Error al obtener estadísticas');
    }
  }

  // ========================================
  // MÉTODO PARA AUTENTICACIÓN DISCORD
  // ========================================

  async handleDiscordLogin(discordUser: any) {
    try {
      const { discordId, username, email, avatar } = discordUser;

      // Buscar usuario existente por email o discordId
      const user = await this.userRepository.findOne({
        where: [
          { email: email },
          // Si tienes campo discordId en tu entidad User, usar esta línea:
          // { discordId: discordId }
        ],
      });

      if (user) {
        // Usuario existente - actualizar datos de Discord si es necesario
        if (!user.isActive) {
          return {
            success: false,
            message: 'Cuenta inactiva. Contacte al administrador.',
          };
        }

        // Generar token JWT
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
        // Usuario nuevo - crear cuenta
        if (!email) {
          return {
            success: false,
            message: 'Email requerido para crear cuenta',
          };
        }

        // Crear nuevo usuario con datos de Discord
        const newUser = this.userRepository.create({
          email: email,
          fullName: username || email.split('@')[0],
          password: '', // Sin contraseña para usuarios de Discord
          isActive: true,
          roles: ['user'], // Rol por defecto
          // Si tienes campo discordId, agregar:
          // discordId: discordId,
          // avatar: avatar
        });

        await this.userRepository.save(newUser);

        // Generar token JWT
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
      console.error('Error en handleDiscordLogin:', error);
      return {
        success: false,
        message: 'Error interno del servidor',
      };
    }
  }

  // ========================================
  // MÉTODOS PRIVADOS
  // ========================================

  // Método original para generar token JWT
  private getJwtToken(payload: JwtPayload) {
    const token = this.jwtService.sign(payload);
    return token;
  }

  // Método para manejar errores de base de datos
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
