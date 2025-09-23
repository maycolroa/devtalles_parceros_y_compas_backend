import 'reflect-metadata';
import { validate } from 'class-validator';

import { PostsPaginationDto } from './posts-pagination.dto';
import { PostStatus } from '../../enums';

describe('posts-pagination.dto.spec', () => {
  it('should validate with default values', async () => {
    const dto = new PostsPaginationDto();

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with all fields', async () => {
    const dto = new PostsPaginationDto();
    dto.page = 2;
    dto.limit = 20;
    dto.search = 'test search';
    dto.categoryId = 1;
    dto.sortBy = 'title';
    dto.sortOrder = 'ASC';
    dto.status = PostStatus.PUBLISHED;
    dto.isFeatured = true;

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with invalid sortBy', async () => {
    const dto = new PostsPaginationDto();
    dto.sortBy = 'invalidField';

    const errors = await validate(dto);
    const sortByError = errors.find((error) => error.property === 'sortBy');

    expect(sortByError).toBeDefined();
  });

  it('should not validate with invalid sortOrder', async () => {
    const dto = new PostsPaginationDto();
    dto.sortOrder = 'INVALID' as 'ASC' | 'DESC';

    const errors = await validate(dto);
    const sortOrderError = errors.find(
      (error) => error.property === 'sortOrder',
    );

    expect(sortOrderError).toBeDefined();
  });

  it('should not validate with invalid status', async () => {
    const dto = new PostsPaginationDto();
    dto.status = 'INVALID_STATUS' as PostStatus;

    const errors = await validate(dto);
    const statusError = errors.find((error) => error.property === 'status');

    expect(statusError).toBeDefined();
  });

  it('should not validate with invalid categoryId', async () => {
    const dto = new PostsPaginationDto();
    dto.categoryId = 'not-a-number' as unknown as number;

    const errors = await validate(dto);
    const categoryIdError = errors.find(
      (error) => error.property === 'categoryId',
    );

    expect(categoryIdError).toBeDefined();
  });

  it('should use default values', () => {
    const dto = new PostsPaginationDto();

    expect(dto.sortBy).toBe('createdAt');
    expect(dto.sortOrder).toBe('DESC');
  });
});
