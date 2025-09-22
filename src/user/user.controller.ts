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
import { UsersService } from './user.service';
import {
  CreateUserDto,
  LoginUserDto,
  UpdateUserDto,
  AdminCreateUserDto,
  UserFilterDto,
} from './dto';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from './decorators/get-user.decorator';
import { UserEntity } from './entities/user.entity';
import type { Response } from 'express';

/**
 * Users Controller - Handles user authentication, management and Discord OAuth
 */
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ========================================
  // ORIGINAL ROUTES (unchanged)
  // ========================================

  // Public user registration
  @Post('register')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // User login
  @Post('login')
  loginUser(@Body() loginUserDto: LoginUserDto) {
    return this.usersService.loginUser(loginUserDto);
  }

  // Protected route for testing authentication
  @Get('private')
  @UseGuards(AuthGuard())
  testingPrivateRoute(@GetUser() user: UserEntity) {
    return {
      message: 'Verificando usuario en consola',
      user,
    };
  }

  // ========================================
  // DISCORD AUTHENTICATION ROUTES
  // ========================================

  // Start Discord OAuth flow
  @Get('auth/discord')
  @UseGuards(AuthGuard('discord'))
  discordAuth() {
    // Redirects automatically to Discord - Passport handles everything
  }

  // Discord OAuth callback
  @Get('auth/discord/callback')
  @UseGuards(AuthGuard('discord'))
  async discordCallback(@Req() req: any, @Res() res: Response) {
    try {
      // Discord user data comes from req.user via strategy
      const discordUser = req.user;

      // Find or create user in our database
      const result = await this.usersService.handleDiscordLogin(discordUser);

      if (result.success) {
        // Redirect to frontend with token
        const frontendUrl = `http://localhost:5173/auth/discord/success?token=${result.token}&user=${encodeURIComponent(JSON.stringify(result.user))}`;
        return res.redirect(frontendUrl);
      } else {
        // Redirect to frontend with error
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
  // NEW USER ROUTES
  // ========================================

  // Validate JWT token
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

  // Get current user profile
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
  // ADMINISTRATIVE ROUTES (require authentication)
  // ========================================

  // Check if email exists (for real-time validation)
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

  // Get user statistics (admin only)
  @Get('statistics')
  @UseGuards(AuthGuard())
  async getStatistics(@GetUser() currentUser: UserEntity) {
    // Only admin users can view statistics
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para ver estadísticas');
    }

    return this.usersService.getStatistics();
  }

  // Get all users with filters and pagination (admin only)
  @Get('admin/list')
  @UseGuards(AuthGuard())
  async findAll(
    @Query(new ValidationPipe({ transform: true })) filterDto: UserFilterDto,
    @GetUser() currentUser: UserEntity,
  ) {
    // Only admin users can list all users
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para listar usuarios');
    }

    return this.usersService.findAll(filterDto);
  }

  // Create user from admin panel (more options than public registration)
  @Post('admin/create')
  @UseGuards(AuthGuard())
  async createByAdmin(
    @Body() adminCreateUserDto: AdminCreateUserDto,
    @GetUser() currentUser: UserEntity,
  ) {
    // Only admin users can create other users
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para crear usuarios');
    }

    return this.usersService.createByAdmin(adminCreateUserDto);
  }

  // Get specific user by ID
  @Get('admin/:id')
  @UseGuards(AuthGuard())
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser() currentUser: UserEntity,
  ) {
    // Admin can view any user, regular users only their own profile
    if (!currentUser.roles.includes('admin') && currentUser.id !== id) {
      throw new ForbiddenException('No tienes permisos para ver este usuario');
    }

    return this.usersService.findOne(id);
  }

  // Update user
  @Put('admin/:id')
  @UseGuards(AuthGuard())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @GetUser() currentUser: UserEntity,
  ) {
    // Admin can update any user, regular users only their own profile
    if (!currentUser.roles.includes('admin') && currentUser.id !== id) {
      throw new ForbiddenException(
        'No tienes permisos para actualizar este usuario',
      );
    }

    // If not admin and trying to change roles, deny
    if (!currentUser.roles.includes('admin') && updateUserDto.roles) {
      delete updateUserDto.roles;
    }

    return this.usersService.update(id, updateUserDto);
  }

  // Delete user (admin only)
  @Delete('admin/:id')
  @UseGuards(AuthGuard())
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser() currentUser: UserEntity,
  ) {
    // Only admin can delete users
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para eliminar usuarios');
    }

    // Prevent admin from deleting their own account
    if (currentUser.id === id) {
      throw new BadRequestException('No puedes eliminar tu propia cuenta');
    }

    return this.usersService.remove(id);
  }

  // Toggle user status (activate/deactivate)
  @Put('admin/:id/status')
  @UseGuards(AuthGuard())
  async toggleStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('isActive') isActive: boolean,
    @GetUser() currentUser: UserEntity,
  ) {
    // Only admin can change user status
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException(
        'No tienes permisos para cambiar estados de usuario',
      );
    }

    // Prevent admin from deactivating their own account
    if (currentUser.id === id && !isActive) {
      throw new BadRequestException('No puedes desactivar tu propia cuenta');
    }

    return this.usersService.toggleStatus(id, isActive);
  }

  // ========================================
  // USER PROFILE ROUTES
  // ========================================

  // Update own profile (simplified version for regular users)
  @Put('profile')
  @UseGuards(AuthGuard())
  async updateProfile(
    @Body() updateUserDto: UpdateUserDto,
    @GetUser() currentUser: UserEntity,
  ) {
    // Regular users cannot change roles or status
    const { roles, isActive, ...allowedUpdates } = updateUserDto;

    return this.usersService.update(currentUser.id, allowedUpdates);
  }

  // Change own password
  @Put('profile/password')
  @UseGuards(AuthGuard())
  async changePassword(
    @Body('password') newPassword: string,
    @GetUser() currentUser: UserEntity,
  ) {
    return this.usersService.update(currentUser.id, { password: newPassword });
  }
}
