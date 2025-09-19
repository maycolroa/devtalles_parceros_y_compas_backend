import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  ValidationPipe,
  ForbiddenException,
  BadRequestException,
  Req,
  Res,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express';

import { UsersService } from './user.service';
import {
  CreateUserDto,
  LoginUserDto,
  UpdateUserDto,
  AdminCreateUserDto,
  UserFilterDto,
} from './dto';
import { GetUser } from './decorators/get-user.decorator';
import { UserEntity } from './entities/user.entity';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ========================================
  // RUTAS ORIGINALES (sin cambios)
  // ========================================

  // Ruta para registrar usuarios (registro público)
  @Post('register')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // Ruta para iniciar sesión
  @Post('login')
  loginUser(@Body() loginUserDto: LoginUserDto) {
    return this.usersService.loginUser(loginUserDto);
  }

  // Ruta privada protegida con autenticación (original)
  @Get('private')
  @UseGuards(AuthGuard())
  testingPrivateRoute(@GetUser() user: UserEntity) {
    return {
      message: 'Verificando usuario en consola',
      user,
    };
  }

  // ========================================
  // RUTAS DE AUTENTICACIÓN DISCORD
  // ========================================

  // Iniciar proceso de autenticación con Discord
  @Get('auth/discord')
  @UseGuards(AuthGuard('discord'))
  discordAuth() {
    // Este endpoint redirige automáticamente a Discord
    // No necesita implementación, Passport maneja todo
  }

  // Callback de Discord después de la autenticación
  @Get('auth/discord/callback')
  @UseGuards(AuthGuard('discord'))
  async discordCallback(@Req() req: any, @Res() res: Response) {
    try {
      // El usuario de Discord viene en req.user gracias a la estrategia
      const discordUser = req.user;

      // Buscar o crear usuario en nuestra base de datos
      const result = await this.usersService.handleDiscordLogin(discordUser);

      if (result.success) {
        // Redirigir al frontend con el token
        const frontendUrl = `http://localhost:5173/auth/discord/success?token=${result.token}&user=${encodeURIComponent(JSON.stringify(result.user))}`;
        return res.redirect(frontendUrl);
      } else {
        // Redirigir al frontend con error
        const frontendUrl = `http://localhost:5173/auth/discord/error?message=${encodeURIComponent(result.message)}`;
        return res.redirect(frontendUrl);
      }
    } catch (error) {
      console.error('Error en Discord callback:', error);
      const frontendUrl = `http://localhost:5173/auth/discord/error?message=${encodeURIComponent('Error interno del servidor')}`;
      return res.redirect(frontendUrl);
    }
  }

  // ========================================
  // NUEVAS RUTAS DE USUARIO
  // ========================================

  // Validar token (útil para el frontend)
  @Get('validate-token')
  @UseGuards(AuthGuard())
  validateToken(@GetUser() user: UserEntity) {
    return {
      ok: true,
      valid: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        isActive: user.isActive,
        roles: user.roles,
      },
    };
  }

  // Obtener perfil del usuario actual
  @Get('profile')
  @UseGuards(AuthGuard())
  getProfile(@GetUser() user: UserEntity) {
    return {
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        isActive: user.isActive,
        roles: user.roles,
      },
    };
  }

  // ========================================
  // RUTAS ADMINISTRATIVAS (requieren autenticación)
  // ========================================

  // Verificar si un email ya existe (útil para validaciones en tiempo real)
  @Get('check-email')
  @UseGuards(AuthGuard())
  async checkEmail(
    @Query('email') email: string,
    @Query('excludeId') excludeId?: string,
  ) {
    if (!email) {
      return { exists: false };
    }

    const exists = await this.usersService.checkEmailExists(email, excludeId);
    return { exists };
  }

  // Obtener estadísticas de usuarios
  @Get('statistics')
  @UseGuards(AuthGuard())
  async getStatistics(@GetUser() currentUser: UserEntity) {
    // Solo usuarios con rol admin pueden ver estadísticas
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para ver estadísticas');
    }

    return this.usersService.getStatistics();
  }

  // Obtener todos los usuarios (con filtros y paginación)
  @Get('admin/list')
  @UseGuards(AuthGuard())
  async findAll(
    @Query(new ValidationPipe({ transform: true })) filterDto: UserFilterDto,
    @GetUser() currentUser: UserEntity,
  ) {
    // Solo usuarios con rol admin pueden listar todos los usuarios
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para listar usuarios');
    }

    return this.usersService.findAll(filterDto);
  }

  // Crear usuario desde admin (con más opciones que el registro público)
  @Post('admin/create')
  @UseGuards(AuthGuard())
  async createByAdmin(
    @Body() adminCreateUserDto: AdminCreateUserDto,
    @GetUser() currentUser: UserEntity,
  ) {
    // Solo usuarios con rol admin pueden crear otros usuarios
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para crear usuarios');
    }

    return this.usersService.createByAdmin(adminCreateUserDto);
  }

  // Obtener usuario específico por ID
  @Get('admin/:id')
  @UseGuards(AuthGuard())
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser() currentUser: UserEntity,
  ) {
    // Admin puede ver cualquier usuario, usuarios normales solo su propio perfil
    if (!currentUser.roles.includes('admin') && currentUser.id !== id) {
      throw new ForbiddenException('No tienes permisos para ver este usuario');
    }

    return this.usersService.findOne(id);
  }

  // Actualizar usuario
  @Put('admin/:id')
  @UseGuards(AuthGuard())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @GetUser() currentUser: UserEntity,
  ) {
    // Admin puede actualizar cualquier usuario, usuarios normales solo su propio perfil
    if (!currentUser.roles.includes('admin') && currentUser.id !== id) {
      throw new ForbiddenException(
        'No tienes permisos para actualizar este usuario',
      );
    }

    // Si no es admin y está tratando de cambiar roles, denegar
    if (!currentUser.roles.includes('admin') && updateUserDto.roles) {
      delete updateUserDto.roles;
    }

    return this.usersService.update(id, updateUserDto);
  }

  // Eliminar usuario
  @Delete('admin/:id')
  @UseGuards(AuthGuard())
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser() currentUser: UserEntity,
  ) {
    // Solo admin puede eliminar usuarios
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para eliminar usuarios');
    }

    // Evitar que el admin se elimine a sí mismo
    if (currentUser.id === id) {
      throw new BadRequestException('No puedes eliminar tu propia cuenta');
    }

    return this.usersService.remove(id);
  }

  // Cambiar estado de usuario (activar/desactivar)
  @Put('admin/:id/status')
  @UseGuards(AuthGuard())
  async toggleStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('isActive') isActive: boolean,
    @GetUser() currentUser: UserEntity,
  ) {
    // Solo admin puede cambiar estados
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException(
        'No tienes permisos para cambiar estados de usuario',
      );
    }

    // Evitar que el admin se desactive a sí mismo
    if (currentUser.id === id && !isActive) {
      throw new BadRequestException('No puedes desactivar tu propia cuenta');
    }

    return this.usersService.toggleStatus(id, isActive);
  }

  // ========================================
  // RUTAS DE PERFIL DE USUARIO
  // ========================================

  // Actualizar perfil propio (versión simplificada para usuarios normales)
  @Put('profile')
  @UseGuards(AuthGuard())
  async updateProfile(
    @Body() updateUserDto: UpdateUserDto,
    @GetUser() currentUser: UserEntity,
  ) {
    // Usuarios normales no pueden cambiar roles ni estado
    const { roles, isActive, ...allowedUpdates } = updateUserDto;

    return this.usersService.update(currentUser.id, allowedUpdates);
  }

  // Cambiar contraseña propia
  @Put('profile/password')
  @UseGuards(AuthGuard())
  async changePassword(
    @Body('password') newPassword: string,
    @GetUser() currentUser: UserEntity,
  ) {
    return this.usersService.update(currentUser.id, { password: newPassword });
  }
}
