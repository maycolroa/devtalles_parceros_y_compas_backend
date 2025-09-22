import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';

import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { UserEntity } from '../entities/user.entity';
import { envs } from '../../configs';

/**
 * JWT Strategy - Handles JWT token validation and user authentication
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {
    super({
      secretOrKey: envs.jwt.secret, // JWT secret for token verification
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Extract token from Authorization header
    });
  }

  /**
   * Validates JWT payload and returns authenticated user
   * @param payload - JWT payload containing user ID
   * @returns Authenticated user entity
   * @throws UnauthorizedException if token is invalid or user is inactive
   */
  async validate(payload: JwtPayload): Promise<UserEntity> {
    const { id } = payload;
    const user = await this.userRepository.findOneBy({ id });

    // Validate that the user exists
    if (!user) throw new UnauthorizedException('Token no válido');

    // Validate that the user is active
    if (!user.isActive)
      throw new UnauthorizedException(
        'Usuario inactivo, contacta con un administrador',
      );

    return user;
  }
}
