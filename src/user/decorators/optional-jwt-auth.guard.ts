import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Optional JWT Auth Guard - Allows requests with or without authentication
 * Returns null for unauthenticated users instead of throwing an error
 */
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  // Handle authentication result - return null instead of throwing error
  handleRequest(err: any, user: any) {
    if (err || !user) {
      return null;
    }

    return user;
  }

  // Always allow activation, even if authentication fails
  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const result = await super.canActivate(context);
      return result as boolean;
    } catch {
      return true; // Allow access even if JWT validation fails
    }
  }
}
