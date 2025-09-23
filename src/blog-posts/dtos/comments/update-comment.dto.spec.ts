import { validate } from 'class-validator';

import { UpdateCommentDto } from './update-comment.dto';

describe('update-comment.dto.spec', () => {
  it('should validate with valid content', async () => {
    const dto = new UpdateCommentDto();
    dto.content = 'Updated comment content';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with all fields', async () => {
    const dto = new UpdateCommentDto();
    dto.content = 'Updated comment with all fields';
    dto.isActive = false;

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with empty object (all fields optional)', async () => {
    const dto = new UpdateCommentDto();

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with empty content', async () => {
    const dto = new UpdateCommentDto();
    dto.content = ''; // Less than 1 character

    const errors = await validate(dto);
    const contentError = errors.find((error) => error.property === 'content');
    const constraints = contentError?.constraints;

    expect(contentError).toBeDefined();
    expect(constraints).toEqual({
      minLength: 'content must be longer than or equal to 1 characters',
    });
  });

  it('should not validate with too long content', async () => {
    const dto = new UpdateCommentDto();
    dto.content = 'A'.repeat(1001); // More than 1000 characters

    const errors = await validate(dto);
    const contentError = errors.find((error) => error.property === 'content');
    const constraints = contentError?.constraints;

    expect(contentError).toBeDefined();
    expect(constraints).toEqual({
      maxLength: 'content must be shorter than or equal to 1000 characters',
    });
  });

  it('should not validate with non-boolean isActive', async () => {
    const dto = new UpdateCommentDto();
    dto.isActive = 'true' as unknown as boolean;

    const errors = await validate(dto);
    const isActiveError = errors.find((error) => error.property === 'isActive');

    expect(isActiveError).toBeDefined();
  });

  it('should validate with maximum content length', async () => {
    const dto = new UpdateCommentDto();
    dto.content = 'A'.repeat(1000); // Exactly 1000 characters

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });
});
