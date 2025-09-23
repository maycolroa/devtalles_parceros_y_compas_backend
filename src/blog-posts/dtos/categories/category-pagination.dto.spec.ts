import 'reflect-metadata';
import { validate } from 'class-validator';

import { CategoryPaginationDto } from './category-pagination.dto';

describe('category-pagination.dto.spec', () => {
  it('should validate with default values', async () => {
    const dto = new CategoryPaginationDto();

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with all fields', async () => {
    const dto = new CategoryPaginationDto();
    dto.page = 2;
    dto.limit = 15;
    dto.name = 'technology';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with name filter', async () => {
    const dto = new CategoryPaginationDto();
    dto.name = 'Web Development';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with non-string name', async () => {
    const dto = new CategoryPaginationDto();
    dto.name = 12345 as unknown as string;

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'name');

    expect(nameError).toBeDefined();
  });
});
