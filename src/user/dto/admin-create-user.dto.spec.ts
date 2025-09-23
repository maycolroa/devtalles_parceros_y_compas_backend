import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

import { AdminCreateUserDto } from './admin-create-user.dto';

describe('admin-create-user.dto.spec', () => {
  it('should accept valid admin user creation data', async () => {
    const userData = {
      email: 'admin@example.com',
      password: 'AdminPass123',
      fullName: 'Admin User',
      isActive: true,
      roles: ['admin', 'user'],
    };

    const adminCreateUserDto = plainToInstance(AdminCreateUserDto, userData);
    const errors = await validate(adminCreateUserDto);

    expect(errors).toHaveLength(0);
    expect(adminCreateUserDto.email).toBe('admin@example.com');
    expect(adminCreateUserDto.password).toBe('AdminPass123');
    expect(adminCreateUserDto.fullName).toBe('Admin User');
    expect(adminCreateUserDto.isActive).toBe(true);
    expect(adminCreateUserDto.roles).toEqual(['admin', 'user']);
  });

  it('should accept minimal required data', async () => {
    const userData = {
      email: 'user@example.com',
      password: 'UserPass123',
      fullName: 'Regular User',
    };

    const adminCreateUserDto = plainToInstance(AdminCreateUserDto, userData);
    const errors = await validate(adminCreateUserDto);

    expect(errors).toHaveLength(0);
    expect(adminCreateUserDto.email).toBe('user@example.com');
    expect(adminCreateUserDto.password).toBe('UserPass123');
    expect(adminCreateUserDto.fullName).toBe('Regular User');
    expect(adminCreateUserDto.isActive).toBeUndefined();
    expect(adminCreateUserDto.roles).toBeUndefined();
  });

  it('should reject invalid email format', async () => {
    const userData = {
      email: 'invalid-email',
      password: 'ValidPass123',
      fullName: 'Test User',
    };

    const adminCreateUserDto = plainToInstance(AdminCreateUserDto, userData);
    const errors = await validate(adminCreateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('email');
  });

  it('should reject password shorter than 6 characters', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'Ab1',
      fullName: 'Test User',
    };

    const adminCreateUserDto = plainToInstance(AdminCreateUserDto, userData);
    const errors = await validate(adminCreateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
  });

  it('should reject password without required pattern', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'invalidpassword',
      fullName: 'Test User',
    };

    const adminCreateUserDto = plainToInstance(AdminCreateUserDto, userData);
    const errors = await validate(adminCreateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
    expect(errors[0].constraints?.matches).toContain('mayúscula');
  });

  it('should reject fullName shorter than 3 characters', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'ValidPass123',
      fullName: 'AB',
    };

    const adminCreateUserDto = plainToInstance(AdminCreateUserDto, userData);
    const errors = await validate(adminCreateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('fullName');
  });

  it('should reject non-boolean isActive value', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'ValidPass123',
      fullName: 'Test User',
      isActive: 'true',
    };

    const adminCreateUserDto = plainToInstance(AdminCreateUserDto, userData);
    const errors = await validate(adminCreateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('isActive');
  });

  it('should reject non-array roles value', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'ValidPass123',
      fullName: 'Test User',
      roles: 'admin',
    };

    const adminCreateUserDto = plainToInstance(AdminCreateUserDto, userData);
    const errors = await validate(adminCreateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('roles');
  });

  it('should reject roles array with non-string values', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'ValidPass123',
      fullName: 'Test User',
      roles: ['admin', 123, true],
    };

    const adminCreateUserDto = plainToInstance(AdminCreateUserDto, userData);
    const errors = await validate(adminCreateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('roles');
  });

  it('should reject missing required fields', async () => {
    const userData = {
      email: 'test@example.com',
      // Missing password and fullName
    };

    const adminCreateUserDto = plainToInstance(AdminCreateUserDto, userData);
    const errors = await validate(adminCreateUserDto);

    expect(errors.length).toBeGreaterThan(0);
    const properties = errors.map((error) => error.property);
    expect(properties).toContain('password');
    expect(properties).toContain('fullName');
  });
});