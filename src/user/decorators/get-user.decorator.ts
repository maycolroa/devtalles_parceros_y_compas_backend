import {
  createParamDecorator,
  ExecutionContext,
  InternalServerErrorException,
} from '@nestjs/common';

// Custom decorator to extract authenticated user from request
export const GetUser = createParamDecorator((data, ctx: ExecutionContext) => {
  // Get HTTP request from execution context
  const req = ctx.switchToHttp().getRequest();
  const user = req.user;

  // Verify that user exists in request
  if (!user) {
    throw new InternalServerErrorException(
      'Usuario no encontrado en la request',
    );
  }

  return user;
});
