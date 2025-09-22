import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Custom decorator to optionally extract user from request (returns null if not authenticated)
export const GetUserOptional = createParamDecorator(
  (data, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    const user = req.user;
    return user || null; // Return user if exists, null otherwise
  },
);
