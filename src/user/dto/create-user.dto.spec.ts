import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

import { CreateUserDto } from './create-user.dto';

describe('create-user.dto.spec', () => {
  it('should accept valid user data', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'ValidPass123',
      fullName: 'Test User',
    };

    const createUserDto = plainToInstance(CreateUserDto, userData);
    const errors = await validate(createUserDto);

    expect(errors).toHaveLength(0);
    expect(createUserDto.email).toBe('test@example.com');
    expect(createUserDto.password).toBe('ValidPass123');
    expect(createUserDto.fullName).toBe('Test User');
  });

  it('should reject invalid email format', async () => {
    const userData = {
      email: 'invalid-email',
      password: 'ValidPass123',
      fullName: 'Test User',
    };

    const createUserDto = plainToInstance(CreateUserDto, userData);
    const errors = await validate(createUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('email');
  });

  it('should reject password without uppercase letter', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'validpass123',
      fullName: 'Test User',
    };

    const createUserDto = plainToInstance(CreateUserDto, userData);
    const errors = await validate(createUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
    expect(errors[0].constraints?.matches).toContain('mayúscula');
  });

  it('should reject password without lowercase letter', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'VALIDPASS123',
      fullName: 'Test User',
    };

    const createUserDto = plainToInstance(CreateUserDto, userData);
    const errors = await validate(createUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
    expect(errors[0].constraints?.matches).toContain('minúscula');
  });

  it('should reject password without number', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'ValidPassword',
      fullName: 'Test User',
    };

    const createUserDto = plainToInstance(CreateUserDto, userData);
    const errors = await validate(createUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
    expect(errors[0].constraints?.matches).toContain('número');
  });

  it('should reject password longer than 50 characters', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'A'.repeat(50) + '1a', // 52 characters
      fullName: 'Test User',
    };

    const createUserDto = plainToInstance(CreateUserDto, userData);
    const errors = await validate(createUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
  });

  it('should reject fullName shorter than 3 characters', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'ValidPass123',
      fullName: 'AB',
    };

    const createUserDto = plainToInstance(CreateUserDto, userData);
    const errors = await validate(createUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('fullName');
  });

  it('should reject non-string values', async () => {
    const userData = {
      email: 123,
      password: true,
      fullName: null,
    };

    const createUserDto = plainToInstance(CreateUserDto, userData);
    const errors = await validate(createUserDto);

    expect(errors.length).toBeGreaterThan(0);
    const properties = errors.map((error) => error.property);
    expect(properties).toContain('email');
    expect(properties).toContain('password');
    expect(properties).toContain('fullName');
  });
});