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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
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
@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ========================================
  // AUTHENTICATION ROUTES
  // ========================================

  @Post('register')
  @ApiOperation({
    summary: 'Register new user',
    description: 'Creates a new user account with email and password',
  })
  @ApiResponse({ status: 201, description: 'User successfully created' })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or email already exists',
  })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Post('login')
  @ApiOperation({
    summary: 'User login',
    description: 'Authenticates user with email and password',
  })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  loginUser(@Body() loginUserDto: LoginUserDto) {
    return this.usersService.loginUser(loginUserDto);
  }

  @Get('private')
  @ApiOperation({
    summary: 'Test protected route',
    description: 'Protected endpoint for testing JWT authentication',
  })
  @ApiBearerAuth()
  @ApiResponse({ status: 200, description: 'Authentication successful' })
  @ApiResponse({ status: 401, description: 'Invalid or missing token' })
  @UseGuards(AuthGuard())
  testingPrivateRoute(@GetUser() user: UserEntity) {
    return {
      message: 'Verificando usuario en consola',
      user,
    };
  }

  @Get('validate-token')
  @ApiOperation({
    summary: 'Validate JWT token',
    description:
      'Validates the provided JWT token and returns user information',
  })
  @ApiBearerAuth()
  @ApiResponse({ status: 200, description: 'Token is valid' })
  @ApiResponse({ status: 401, description: 'Invalid or expired token' })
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

  // ========================================
  // DISCORD AUTHENTICATION ROUTES
  // ========================================

  @Get('auth/discord')
  @ApiOperation({
    summary: 'Start Discord OAuth flow',
    description: 'Initiates Discord OAuth authentication',
  })
  @UseGuards(AuthGuard('discord'))
  discordAuth() {
    // Redirects automatically to Discord
  }

  @Get('auth/discord/callback')
  @ApiOperation({
    summary: 'Discord OAuth callback',
    description: 'Handles Discord OAuth callback',
  })
  @UseGuards(AuthGuard('discord'))
  async discordCallback(@Req() req: any, @Res() res: Response) {
    try {
      const discordUser = req.user;
      const result = await this.usersService.handleDiscordLogin(discordUser);

      if (result.success) {
        const frontendUrl = `http://localhost:5173/auth/discord/success?token=${result.token}&user=${encodeURIComponent(JSON.stringify(result.user))}`;
        return res.redirect(frontendUrl);
      } else {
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
  // USER PROFILE ROUTES
  // ========================================

  @Get('profile')
  @ApiOperation({
    summary: 'Get current user profile',
    description: 'Returns the profile information of the authenticated user',
  })
  @ApiBearerAuth()
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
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

  @Put('profile')
  @ApiOperation({
    summary: 'Update own profile',
    description: 'Allows users to update their own profile information',
  })
  @ApiBearerAuth()
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @UseGuards(AuthGuard())
  async updateProfile(
    @Body() updateUserDto: UpdateUserDto,
    @GetUser() currentUser: UserEntity,
  ) {
    const { roles, isActive, ...allowedUpdates } = updateUserDto;
    return this.usersService.update(currentUser.id, allowedUpdates);
  }

  @Put('profile/password')
  @ApiOperation({
    summary: 'Change own password',
    description: 'Allows users to change their own password',
  })
  @ApiBearerAuth()
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        password: { type: 'string', example: 'MyNewSecurePassword123' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid password format' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @UseGuards(AuthGuard())
  async changePassword(
    @Body('password') newPassword: string,
    @GetUser() currentUser: UserEntity,
  ) {
    return this.usersService.update(currentUser.id, { password: newPassword });
  }

  // ========================================
  // ADMINISTRATIVE ROUTES
  // ========================================

  @Get('check-email')
  @ApiOperation({
    summary: 'Check if email exists',
    description: 'Validates if an email address is already registered',
  })
  @ApiBearerAuth()
  @ApiQuery({ name: 'email', description: 'Email to check', required: true })
  @ApiQuery({
    name: 'excludeId',
    description: 'User ID to exclude',
    required: false,
  })
  @ApiResponse({ status: 200, description: 'Email check result' })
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

  @Get('statistics')
  @ApiOperation({
    summary: 'Get user statistics (Admin only)',
    description: 'Returns comprehensive user statistics for dashboard',
  })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @UseGuards(AuthGuard())
  async getStatistics(@GetUser() currentUser: UserEntity) {
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para ver estadísticas');
    }
    return this.usersService.getStatistics();
  }

  @Get('admin/list')
  @ApiOperation({
    summary: 'Get all users with filters (Admin only)',
    description: 'Returns paginated list of users with filtering options',
  })
  @ApiBearerAuth()
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @UseGuards(AuthGuard())
  async findAll(
    @Query(new ValidationPipe({ transform: true })) filterDto: UserFilterDto,
    @GetUser() currentUser: UserEntity,
  ) {
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para listar usuarios');
    }
    return this.usersService.findAll(filterDto);
  }

  @Post('admin/create')
  @ApiOperation({
    summary: 'Create user (Admin only)',
    description: 'Creates a new user with extended options from admin panel',
  })
  @ApiBearerAuth()
  @ApiResponse({ status: 201, description: 'User created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input or email exists' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @UseGuards(AuthGuard())
  async createByAdmin(
    @Body() adminCreateUserDto: AdminCreateUserDto,
    @GetUser() currentUser: UserEntity,
  ) {
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para crear usuarios');
    }
    return this.usersService.createByAdmin(adminCreateUserDto);
  }

  @Get('admin/:id')
  @ApiOperation({
    summary: 'Get user by ID',
    description: 'Returns specific user information by ID',
  })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'User ID (UUID)' })
  @ApiResponse({ status: 200, description: 'User retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @UseGuards(AuthGuard())
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser() currentUser: UserEntity,
  ) {
    if (!currentUser.roles.includes('admin') && currentUser.id !== id) {
      throw new ForbiddenException('No tienes permisos para ver este usuario');
    }
    return this.usersService.findOne(id);
  }

  @Put('admin/:id')
  @ApiOperation({
    summary: 'Update user',
    description: 'Updates user information (admin can update any user)',
  })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'User ID (UUID)' })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @UseGuards(AuthGuard())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @GetUser() currentUser: UserEntity,
  ) {
    if (!currentUser.roles.includes('admin') && currentUser.id !== id) {
      throw new ForbiddenException(
        'No tienes permisos para actualizar este usuario',
      );
    }

    if (!currentUser.roles.includes('admin') && updateUserDto.roles) {
      delete updateUserDto.roles;
    }

    return this.usersService.update(id, updateUserDto);
  }

  @Delete('admin/:id')
  @ApiOperation({
    summary: 'Delete user (Admin only)',
    description: 'Deletes a user account (cannot delete own account)',
  })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'User ID (UUID)' })
  @ApiResponse({ status: 204, description: 'User deleted successfully' })
  @ApiResponse({ status: 400, description: 'Cannot delete own account' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard())
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser() currentUser: UserEntity,
  ) {
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException('No tienes permisos para eliminar usuarios');
    }

    if (currentUser.id === id) {
      throw new BadRequestException('No puedes eliminar tu propia cuenta');
    }

    return this.usersService.remove(id);
  }

  @Put('admin/:id/status')
  @ApiOperation({
    summary: 'Toggle user status (Admin only)',
    description: 'Activates or deactivates a user account',
  })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'User ID (UUID)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        isActive: { type: 'boolean', example: true },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'User status updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot deactivate own account' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @UseGuards(AuthGuard())
  async toggleStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('isActive') isActive: boolean,
    @GetUser() currentUser: UserEntity,
  ) {
    if (!currentUser.roles.includes('admin')) {
      throw new ForbiddenException(
        'No tienes permisos para cambiar estados de usuario',
      );
    }

    if (currentUser.id === id && !isActive) {
      throw new BadRequestException('No puedes desactivar tu propia cuenta');
    }

    return this.usersService.toggleStatus(id, isActive);
  }
}
