import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';

import { JwtStrategy } from './strategies/jwt.strategy';
import { UsersService } from './user.service';
import { UsersController } from './user.controller';
import { UserEntity } from './entities/user.entity';
import { DiscordStrategy } from './strategies/discord.strategy';
import { envs } from '../configs';

@Module({
  controllers: [UsersController],
  providers: [UsersService, JwtStrategy, DiscordStrategy],
  imports: [
    TypeOrmModule.forFeature([UserEntity]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: envs.jwt.secret,
      signOptions: {
        expiresIn: envs.jwt.expiresIn,
      },
    }),
  ],
  exports: [
    TypeOrmModule,
    JwtStrategy,
    PassportModule,
    JwtModule,
    UsersService,
  ],
})
export class UserModule {}
