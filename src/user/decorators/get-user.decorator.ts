import {
  createParamDecorator,
  ExecutionContext,
  InternalServerErrorException,
} from '@nestjs/common';

// Decorador personalizado para extraer el usuario autenticado de la request
export const GetUser = createParamDecorator((data, ctx: ExecutionContext) => {
  // Obtener la request HTTP del contexto de ejecución
  const req = ctx.switchToHttp().getRequest();
  const user = req.user;

  // Verificar que el usuario existe en la request
  if (!user) {
    throw new InternalServerErrorException(
      'Usuario no encontrado en la request',
    );
  }

  return user;
});
