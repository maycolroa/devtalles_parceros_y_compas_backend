import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt'; 
import { LoginUserDto } from './dto/login-user.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  // Función para crear usuarios
  async create(createUserDto: CreateUserDto) {
    try {
      const { password, ...userData } = createUserDto;
      // Crear usuario con contraseña encriptada
      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync(password, 10)
      });
      await this.userRepository.save(user);
      
      // Eliminar contraseña de la respuesta
      delete user.password;
      
      return {
        ...user,
        token: this.getJwtToken({ id: user.id })
      }; 
    } catch (error) {
      console.log(error);
    }
  }

  // Función para iniciar sesión
  async loginUser(loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;
    // Buscar usuario por email incluyendo la contraseña
    const user = await this.userRepository.findOne({
      where: { email },
      select: { password: true, email: true, id: true },
    });

    if (!user) {
      throw new UnauthorizedException('Usuario incorrecto');
    }

    // Verificar contraseña
    if (!bcrypt.compareSync(password, user.password!)) {
      throw new UnauthorizedException('Contraseña incorrecta');
    }

    // Eliminar contraseña de la respuesta
    delete user.password;

    return {
      ...user,
      token: this.getJwtToken({ id: user.id })
    }; 
  }

  // Método privado para generar token JWT
  private getJwtToken(payload: JwtPayload) {
    const token = this.jwtService.sign(payload);
    return token;
  }
}