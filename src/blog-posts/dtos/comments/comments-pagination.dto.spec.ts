import 'reflect-metadata';
import { validate } from 'class-validator';

import { CommentsPaginationDto } from './comments-pagination.dto';

describe('comments-pagination.dto.spec', () => {
  it('should validate with default values', async () => {
    const dto = new CommentsPaginationDto();

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with all fields', async () => {
    const dto = new CommentsPaginationDto();
    dto.page = 3;
    dto.limit = 25;
    dto.sortBy = 'updatedAt';
    dto.sortOrder = 'ASC';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with invalid sortBy', async () => {
    const dto = new CommentsPaginationDto();
    dto.sortBy = 'invalidField';

    const errors = await validate(dto);
    const sortByError = errors.find((error) => error.property === 'sortBy');

    expect(sortByError).toBeDefined();
  });

  it('should not validate with invalid sortOrder', async () => {
    const dto = new CommentsPaginationDto();
    dto.sortOrder = 'INVALID' as 'ASC' | 'DESC';

    const errors = await validate(dto);
    const sortOrderError = errors.find(
      (error) => error.property === 'sortOrder',
    );

    expect(sortOrderError).toBeDefined();
  });

  it('should use default values', () => {
    const dto = new CommentsPaginationDto();

    expect(dto.sortBy).toBe('createdAt');
    expect(dto.sortOrder).toBe('DESC');
  });
});
