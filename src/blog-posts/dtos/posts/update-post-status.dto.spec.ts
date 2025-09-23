import { validate } from 'class-validator';

import { UpdatePostStatusDto } from './update-post-status.dto';
import { PostStatus } from '../../enums';

describe('update-post-status.dto.spec', () => {
  it('should validate with valid status DRAFT', async () => {
    const dto = new UpdatePostStatusDto();
    dto.status = PostStatus.DRAFT;

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with valid status PUBLISHED', async () => {
    const dto = new UpdatePostStatusDto();
    dto.status = PostStatus.PUBLISHED;

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with valid status ARCHIVED', async () => {
    const dto = new UpdatePostStatusDto();
    dto.status = PostStatus.ARCHIVED;

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with missing status', async () => {
    const dto = new UpdatePostStatusDto();

    const errors = await validate(dto);
    const statusError = errors.find((error) => error.property === 'status');
    const constraints = statusError?.constraints;

    expect(statusError).toBeDefined();
    expect(constraints?.isNotEmpty).toBe('Status is required');
  });

  it('should not validate with invalid status', async () => {
    const dto = new UpdatePostStatusDto();
    dto.status = 'INVALID_STATUS' as PostStatus;

    const errors = await validate(dto);
    const statusError = errors.find((error) => error.property === 'status');
    const constraints = statusError?.constraints;

    expect(statusError).toBeDefined();
    expect(constraints?.isEnum).toBe(
      'Status must be one of the valid values: DRAFT, PUBLISHED, ARCHIVED',
    );
  });
});
