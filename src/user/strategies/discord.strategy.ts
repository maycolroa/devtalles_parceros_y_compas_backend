import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-discord';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DiscordStrategy extends PassportStrategy(Strategy, 'discord') {
  constructor(private configService: ConfigService) {
    super({
      clientID: configService.getOrThrow('DISCORD_CLIENT_ID'),
      clientSecret: configService.getOrThrow('DISCORD_CLIENT_SECRET'),
      callbackURL: configService.getOrThrow('DISCORD_CALLBACK_URL'),
      scope: ['identify', 'email'], // Permisos que solicitamos a Discord
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
  ): Promise<any> {
    // Extraer información del perfil de Discord
    const { id, username, email, avatar } = profile;
    
    // Crear objeto usuario con datos de Discord
    const user = {
      discordId: id,
      username: username,
      email: email,
      avatar: avatar,
      provider: 'discord',
      accessToken,
      refreshToken,
    };

    return user;
  }
}
