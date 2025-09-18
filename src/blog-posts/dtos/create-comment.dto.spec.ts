import 'reflect-metadata';
import { validate } from 'class-validator';

import { CreateCommentDto } from './create-comment.dto';

describe('CreateCommentDto', () => {
  it('should validate with valid data', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'This is a great post! Thanks for sharing.';
    dto.user = 'John Doe';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with minimal content length', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'A'; // Minimum 1 character
    dto.user = 'Jo'; // Minimum 2 characters

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with maximum content length', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'x'.repeat(1000); // Maximum 1000 characters
    dto.user = 'x'.repeat(100); // Maximum 100 characters

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with missing content', async () => {
    const dto = new CreateCommentDto();
    dto.user = 'John Doe';

    const errors = await validate(dto);
    const contentError = errors.find((error) => error.property === 'content');

    expect(contentError).toBeDefined();
    expect(contentError?.constraints).toEqual({
      isString: 'content must be a string',
      maxLength: 'content must be shorter than or equal to 1000 characters',
      minLength: 'content must be longer than or equal to 1 characters',
    });
  });

  it('should not validate with missing user', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'Valid content';

    const errors = await validate(dto);
    const userError = errors.find((error) => error.property === 'user');

    expect(userError).toBeDefined();
    expect(userError?.constraints).toEqual({
      isString: 'user must be a string',
      maxLength: 'user must be shorter than or equal to 100 characters',
      minLength: 'user must be longer than or equal to 2 characters',
    });
  });

  it('should not validate with empty content', async () => {
    const dto = new CreateCommentDto();
    dto.content = ''; // Empty string, less than 1 character
    dto.user = 'John Doe';

    const errors = await validate(dto);
    const contentError = errors.find((error) => error.property === 'content');

    expect(contentError).toBeDefined();
    expect(contentError?.constraints).toEqual({
      minLength: 'content must be longer than or equal to 1 characters',
    });
  });

  it('should not validate with content too long', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'x'.repeat(1001); // More than 1000 characters
    dto.user = 'John Doe';

    const errors = await validate(dto);
    const contentError = errors.find((error) => error.property === 'content');

    expect(contentError).toBeDefined();
    expect(contentError?.constraints).toEqual({
      maxLength: 'content must be shorter than or equal to 1000 characters',
    });
  });

  it('should not validate with user too short', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'Valid content';
    dto.user = 'A'; // Less than 2 characters

    const errors = await validate(dto);
    const userError = errors.find((error) => error.property === 'user');

    expect(userError).toBeDefined();
    expect(userError?.constraints).toEqual({
      minLength: 'user must be longer than or equal to 2 characters',
    });
  });

  it('should not validate with user too long', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'Valid content';
    dto.user = 'x'.repeat(101); // More than 100 characters

    const errors = await validate(dto);
    const userError = errors.find((error) => error.property === 'user');

    expect(userError).toBeDefined();
    expect(userError?.constraints).toEqual({
      maxLength: 'user must be shorter than or equal to 100 characters',
    });
  });

  it('should not validate with non-string content', async () => {
    const dto = new CreateCommentDto();
    dto.content = 123 as unknown as string;
    dto.user = 'John Doe';

    const errors = await validate(dto);
    const contentError = errors.find((error) => error.property === 'content');

    expect(contentError).toBeDefined();
    expect(contentError?.constraints).toEqual({
      isString: 'content must be a string',
      maxLength: 'content must be shorter than or equal to 1000 characters',
      minLength: 'content must be longer than or equal to 1 characters',
    });
  });

  it('should not validate with non-string user', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'Valid content';
    dto.user = 456 as unknown as string;

    const errors = await validate(dto);
    const userError = errors.find((error) => error.property === 'user');

    expect(userError).toBeDefined();
    expect(userError?.constraints).toEqual({
      isString: 'user must be a string',
      maxLength: 'user must be shorter than or equal to 100 characters',
      minLength: 'user must be longer than or equal to 2 characters',
    });
  });
});
