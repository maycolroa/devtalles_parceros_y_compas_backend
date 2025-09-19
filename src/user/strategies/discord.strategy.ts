import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-discord';

import { envs } from '../../configs';

@Injectable()
export class DiscordStrategy extends PassportStrategy(Strategy, 'discord') {
  constructor() {
    super({
      clientID: envs.discord.clientId,
      clientSecret: envs.discord.clientSecret,
      callbackURL: envs.discord.callbackUrl,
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
