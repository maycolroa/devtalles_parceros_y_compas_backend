import { Module } from '@nestjs/common';
import { UsersService } from './user.service';
import { UsersController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy';
import { DiscordStrategy } from './strategies/discord.strategy'; // ← NUEVA IMPORTACIÓN

@Module({
  // Controladores del módulo
  controllers: [UsersController],
  // Servicios y estrategias disponibles
  providers: [
    UsersService, 
    JwtStrategy, 
    DiscordStrategy // ← NUEVA ESTRATEGIA AGREGADA
  ],
  imports: [
    ConfigModule,
    // Registro de la entidad User para TypeORM
    TypeOrmModule.forFeature([User]),
    // Configuración de Passport con JWT como estrategia por defecto
    PassportModule.register({ defaultStrategy: 'jwt' }),
    
    // Configuración asíncrona de JWT
    JwtModule.registerAsync({
      imports: [ConfigModule], 
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => { 
        return {
          // Secreto JWT desde variables de entorno
          secret: configService.getOrThrow('JWT_SECRET'), 
          signOptions: {
            expiresIn: '2h' // Los tokens expiran en 2 horas
          }
        }
      }
    })
  ],
  // Módulos y servicios exportados para uso en otros módulos
  exports: [TypeOrmModule, JwtStrategy, PassportModule, JwtModule]
})
export class UserModule {}
