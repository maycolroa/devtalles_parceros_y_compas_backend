import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

import { UserFilterDto } from './user-filter.dto';

describe('user-filter.dto.spec', () => {
  it('should accept valid filter data with all fields', async () => {
    const filterData = {
      search: 'john doe',
      role: 'admin',
      isActive: 'true',
      page: '2',
      limit: '20',
    };

    const userFilterDto = plainToInstance(UserFilterDto, filterData);
    const errors = await validate(userFilterDto);

    expect(errors).toHaveLength(0);
    expect(userFilterDto.search).toBe('john doe');
    expect(userFilterDto.role).toBe('admin');
    expect(userFilterDto.isActive).toBe(true);
    expect(userFilterDto.page).toBe(2);
    expect(userFilterDto.limit).toBe(20);
  });

  it('should accept default values when not provided', async () => {
    const filterData = {};

    const userFilterDto = plainToInstance(UserFilterDto, filterData);
    const errors = await validate(userFilterDto);

    expect(errors).toHaveLength(0);
    expect(userFilterDto.page).toBe(1);
    expect(userFilterDto.limit).toBe(10);
    expect(userFilterDto.search).toBeUndefined();
    expect(userFilterDto.role).toBeUndefined();
    expect(userFilterDto.isActive).toBeUndefined();
  });

  it('should transform isActive string to boolean', async () => {
    const filterData1 = { isActive: 'true' };
    const filterData2 = { isActive: 'false' };

    const userFilterDto1 = plainToInstance(UserFilterDto, filterData1);
    const userFilterDto2 = plainToInstance(UserFilterDto, filterData2);

    const errors1 = await validate(userFilterDto1);
    const errors2 = await validate(userFilterDto2);

    expect(errors1).toHaveLength(0);
    expect(errors2).toHaveLength(0);
    expect(userFilterDto1.isActive).toBe(true);
    expect(userFilterDto2.isActive).toBe(false);
  });

  it('should reject page less than 1', async () => {
    const filterData = {
      page: '0',
    };

    const userFilterDto = plainToInstance(UserFilterDto, filterData);
    const errors = await validate(userFilterDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('page');
  });

  it('should reject limit less than 1', async () => {
    const filterData = {
      limit: '0',
    };

    const userFilterDto = plainToInstance(UserFilterDto, filterData);
    const errors = await validate(userFilterDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('limit');
  });

  it('should reject limit greater than 100', async () => {
    const filterData = {
      limit: '101',
    };

    const userFilterDto = plainToInstance(UserFilterDto, filterData);
    const errors = await validate(userFilterDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('limit');
  });

  it('should reject non-numeric page and limit values', async () => {
    const filterData = {
      page: 'invalid',
      limit: 'invalid',
    };

    const userFilterDto = plainToInstance(UserFilterDto, filterData);
    const errors = await validate(userFilterDto);

    expect(errors).toHaveLength(2);
    const properties = errors.map((error) => error.property);
    expect(properties).toContain('page');
    expect(properties).toContain('limit');
  });

  it('should reject non-string search and role values', async () => {
    const filterData = {
      search: 123,
      role: true,
    };

    const userFilterDto = plainToInstance(UserFilterDto, filterData);
    const errors = await validate(userFilterDto);

    expect(errors).toHaveLength(2);
    const properties = errors.map((error) => error.property);
    expect(properties).toContain('search');
    expect(properties).toContain('role');
  });

  it('should reject invalid isActive values', async () => {
    const filterData = {
      isActive: 'invalid',
    };

    const userFilterDto = plainToInstance(UserFilterDto, filterData);
    const errors = await validate(userFilterDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('isActive');
  });

  it('should accept partial filter data', async () => {
    const filterData = {
      search: 'test user',
      page: '3',
    };

    const userFilterDto = plainToInstance(UserFilterDto, filterData);
    const errors = await validate(userFilterDto);

    expect(errors).toHaveLength(0);
    expect(userFilterDto.search).toBe('test user');
    expect(userFilterDto.page).toBe(3);
    expect(userFilterDto.limit).toBe(10); // default value
    expect(userFilterDto.role).toBeUndefined();
    expect(userFilterDto.isActive).toBeUndefined();
  });
});