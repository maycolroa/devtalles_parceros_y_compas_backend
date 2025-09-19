import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';

import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { UserEntity } from '../entities/user.entity';
import { envs } from '../../configs';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {
    super({
      // Secreto JWT desde variables de entorno
      secretOrKey: envs.jwt.secret,
      // Extraer token del header Authorization como Bearer token
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    });
  }

  // Validar payload del token y devolver usuario
  async validate(payload: JwtPayload): Promise<UserEntity> {
    const { id } = payload;
    const user = await this.userRepository.findOneBy({ id });

    // Verificar que el usuario existe
    if (!user) throw new UnauthorizedException('Token no válido');

    // Verificar que el usuario está activo
    if (!user.isActive)
      throw new UnauthorizedException(
        'Usuario inactivo, contacta con un administrador',
      );

    return user;
  }
}
