import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-discord';

import { envs } from '../../configs';

/**
 * Discord OAuth Strategy - Handles Discord authentication flow
 */
@Injectable()
export class DiscordStrategy extends PassportStrategy(Strategy, 'discord') {
  constructor() {
    super({
      clientID: envs.discord.clientId,
      clientSecret: envs.discord.clientSecret,
      callbackURL: envs.discord.callbackUrl,
      scope: ['identify', 'email'], // Permissions requested from Discord
    });
  }

  /**
   * Validates Discord user and extracts profile data
   * @param accessToken - Discord access token
   * @param refreshToken - Discord refresh token
   * @param profile - Discord user profile
   * @returns User object with Discord data
   */
  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
  ): Promise<any> {
    // Extract information from Discord profile
    const { id, username, email, avatar } = profile;

    // Create user object with Discord data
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
