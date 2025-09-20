import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { UserEntity } from '../entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly configService: ConfigService,
  ) {
    super({
      // Secreto JWT desde variables de entorno
      secretOrKey: configService.getOrThrow('JWT_SECRET'),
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
