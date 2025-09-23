import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

import { UpdateUserDto } from './update-user.dto';

describe('update-user.dto.spec', () => {
  it('should accept valid update data with all fields', async () => {
    const updateData = {
      email: 'test@example.com',
      password: 'ValidPass123',
      fullName: 'Test User',
      isActive: true,
      roles: ['user', 'admin'],
    };

    const updateUserDto = plainToInstance(UpdateUserDto, updateData);
    const errors = await validate(updateUserDto);

    expect(errors).toHaveLength(0);
    expect(updateUserDto.email).toBe('test@example.com');
    expect(updateUserDto.password).toBe('ValidPass123');
    expect(updateUserDto.fullName).toBe('Test User');
    expect(updateUserDto.isActive).toBe(true);
    expect(updateUserDto.roles).toEqual(['user', 'admin']);
  });

  it('should accept partial update data', async () => {
    const updateData = {
      fullName: 'Updated Name',
    };

    const updateUserDto = plainToInstance(UpdateUserDto, updateData);
    const errors = await validate(updateUserDto);

    expect(errors).toHaveLength(0);
    expect(updateUserDto.fullName).toBe('Updated Name');
    expect(updateUserDto.email).toBeUndefined();
    expect(updateUserDto.password).toBeUndefined();
  });

  it('should accept empty update data', async () => {
    const updateData = {};

    const updateUserDto = plainToInstance(UpdateUserDto, updateData);
    const errors = await validate(updateUserDto);

    expect(errors).toHaveLength(0);
  });

  it('should reject invalid email format', async () => {
    const updateData = {
      email: 'invalid-email',
    };

    const updateUserDto = plainToInstance(UpdateUserDto, updateData);
    const errors = await validate(updateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('email');
  });

  it('should reject password shorter than 6 characters', async () => {
    const updateData = {
      password: 'Ab1',
    };

    const updateUserDto = plainToInstance(UpdateUserDto, updateData);
    const errors = await validate(updateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
  });

  it('should reject password without required pattern', async () => {
    const updateData = {
      password: 'invalidpass',
    };

    const updateUserDto = plainToInstance(UpdateUserDto, updateData);
    const errors = await validate(updateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
    expect(errors[0].constraints?.matches).toContain('mayúscula');
  });

  it('should reject fullName shorter than 3 characters', async () => {
    const updateData = {
      fullName: 'AB',
    };

    const updateUserDto = plainToInstance(UpdateUserDto, updateData);
    const errors = await validate(updateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('fullName');
  });

  it('should reject non-boolean isActive value', async () => {
    const updateData = {
      isActive: 'true',
    };

    const updateUserDto = plainToInstance(UpdateUserDto, updateData);
    const errors = await validate(updateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('isActive');
  });

  it('should reject non-array roles value', async () => {
    const updateData = {
      roles: 'admin',
    };

    const updateUserDto = plainToInstance(UpdateUserDto, updateData);
    const errors = await validate(updateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('roles');
  });

  it('should reject roles array with non-string values', async () => {
    const updateData = {
      roles: ['admin', 123, true],
    };

    const updateUserDto = plainToInstance(UpdateUserDto, updateData);
    const errors = await validate(updateUserDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('roles');
  });
});