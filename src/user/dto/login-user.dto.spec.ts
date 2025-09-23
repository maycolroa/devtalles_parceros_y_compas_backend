import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

import { LoginUserDto } from './login-user.dto';

describe('login-user.dto.spec', () => {
  it('should accept valid login data', async () => {
    const loginData = {
      email: 'test@example.com',
      password: 'ValidPass123',
    };

    const loginUserDto = plainToInstance(LoginUserDto, loginData);
    const errors = await validate(loginUserDto);

    expect(errors).toHaveLength(0);
    expect(loginUserDto.email).toBe('test@example.com');
    expect(loginUserDto.password).toBe('ValidPass123');
  });

  it('should reject invalid email format', async () => {
    const loginData = {
      email: 'invalid-email',
      password: 'ValidPass123',
    };

    const loginUserDto = plainToInstance(LoginUserDto, loginData);
    const errors = await validate(loginUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('email');
  });

  it('should reject password shorter than 6 characters', async () => {
    const loginData = {
      email: 'test@example.com',
      password: 'Ab1',
    };

    const loginUserDto = plainToInstance(LoginUserDto, loginData);
    const errors = await validate(loginUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
  });

  it('should reject password longer than 50 characters', async () => {
    const loginData = {
      email: 'test@example.com',
      password: 'A'.repeat(49) + '1a', // 51 characters
    };

    const loginUserDto = plainToInstance(LoginUserDto, loginData);
    const errors = await validate(loginUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
  });

  it('should reject password without uppercase letter', async () => {
    const loginData = {
      email: 'test@example.com',
      password: 'validpass123',
    };

    const loginUserDto = plainToInstance(LoginUserDto, loginData);
    const errors = await validate(loginUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
    expect(errors[0].constraints?.matches).toContain('mayúscula');
  });

  it('should reject password without lowercase letter', async () => {
    const loginData = {
      email: 'test@example.com',
      password: 'VALIDPASS123',
    };

    const loginUserDto = plainToInstance(LoginUserDto, loginData);
    const errors = await validate(loginUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
    expect(errors[0].constraints?.matches).toContain('minúscula');
  });

  it('should reject password without number', async () => {
    const loginData = {
      email: 'test@example.com',
      password: 'ValidPassword',
    };

    const loginUserDto = plainToInstance(LoginUserDto, loginData);
    const errors = await validate(loginUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
    expect(errors[0].constraints?.matches).toContain('número');
  });

  it('should reject non-string values', async () => {
    const loginData = {
      email: 123,
      password: true,
    };

    const loginUserDto = plainToInstance(LoginUserDto, loginData);
    const errors = await validate(loginUserDto);

    expect(errors.length).toBeGreaterThan(0);
    const properties = errors.map((error) => error.property);
    expect(properties).toContain('email');
    expect(properties).toContain('password');
  });
});