import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

import { PaginationDto } from './pagination.dto';

describe('pagination.dto.spec', () => {
  it('should create pagination dto with default values', () => {
    const paginationDto = new PaginationDto();

    expect(paginationDto.page).toBe(1);
    expect(paginationDto.limit).toBe(10);
  });

  it('should accept valid page and limit values', async () => {
    const paginationData = {
      page: '5',
      limit: '20',
    };

    const paginationDto = plainToInstance(PaginationDto, paginationData);
    const errors = await validate(paginationDto);

    expect(errors).toHaveLength(0);
    expect(paginationDto.page).toBe(5);
    expect(paginationDto.limit).toBe(20);
  });

  it('should reject page less than 1', async () => {
    const paginationData = {
      page: '0',
      limit: '10',
    };

    const paginationDto = plainToInstance(PaginationDto, paginationData);
    const errors = await validate(paginationDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('page');
  });

  it('should reject limit less than 1', async () => {
    const paginationData = {
      page: '1',
      limit: '0',
    };

    const paginationDto = plainToInstance(PaginationDto, paginationData);
    const errors = await validate(paginationDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('limit');
  });

  it('should reject limit greater than 100', async () => {
    const paginationData = {
      page: '1',
      limit: '101',
    };

    const paginationDto = plainToInstance(PaginationDto, paginationData);
    const errors = await validate(paginationDto);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('limit');
  });

  it('should reject non-numeric values', async () => {
    const paginationData = {
      page: 'invalid',
      limit: 'invalid',
    };

    const paginationDto = plainToInstance(PaginationDto, paginationData);
    const errors = await validate(paginationDto);

    expect(errors).toHaveLength(2);
    expect(errors.map((error) => error.property)).toContain('page');
    expect(errors.map((error) => error.property)).toContain('limit');
  });
});