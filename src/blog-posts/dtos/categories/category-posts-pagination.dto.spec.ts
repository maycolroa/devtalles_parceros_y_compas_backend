import 'reflect-metadata';
import { validate } from 'class-validator';

import { CategoryPostsPaginationDto } from './category-posts-pagination.dto';
import { PostStatus } from '../../enums';

describe('category-posts-pagination.dto.spec', () => {
  it('should validate with default values', async () => {
    const dto = new CategoryPostsPaginationDto();

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with all fields', async () => {
    const dto = new CategoryPostsPaginationDto();
    dto.page = 2;
    dto.limit = 15;
    dto.search = 'javascript';
    dto.sortBy = 'title';
    dto.sortOrder = 'ASC';
    dto.status = PostStatus.PUBLISHED;
    dto.isFeatured = true;

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with invalid sortBy', async () => {
    const dto = new CategoryPostsPaginationDto();
    dto.sortBy = 'invalidField';

    const errors = await validate(dto);
    const sortByError = errors.find((error) => error.property === 'sortBy');

    expect(sortByError).toBeDefined();
  });

  it('should not validate with invalid sortOrder', async () => {
    const dto = new CategoryPostsPaginationDto();
    dto.sortOrder = 'INVALID' as 'ASC' | 'DESC';

    const errors = await validate(dto);
    const sortOrderError = errors.find(
      (error) => error.property === 'sortOrder',
    );

    expect(sortOrderError).toBeDefined();
  });

  it('should not validate with invalid status', async () => {
    const dto = new CategoryPostsPaginationDto();
    dto.status = 'INVALID_STATUS' as PostStatus;

    const errors = await validate(dto);
    const statusError = errors.find((error) => error.property === 'status');

    expect(statusError).toBeDefined();
  });

  it('should use default values', () => {
    const dto = new CategoryPostsPaginationDto();

    expect(dto.sortBy).toBe('createdAt');
    expect(dto.sortOrder).toBe('DESC');
  });
});
