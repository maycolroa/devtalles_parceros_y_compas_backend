import { validate } from 'class-validator';

import { CreateCommentDto } from './create-comment.dto';

describe('create-comment.dto.spec', () => {
  it('should validate with valid data', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'This is a great post!';
    dto.user = 'John Doe';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with long content', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'A'.repeat(1000); // Maximum allowed length
    dto.user = 'Test User';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with missing content', async () => {
    const dto = new CreateCommentDto();
    dto.user = 'John Doe';

    const errors = await validate(dto);
    const contentError = errors.find((error) => error.property === 'content');

    expect(contentError).toBeDefined();
  });

  it('should not validate with empty content', async () => {
    const dto = new CreateCommentDto();
    dto.content = ''; // Less than 1 character
    dto.user = 'John Doe';

    const errors = await validate(dto);
    const contentError = errors.find((error) => error.property === 'content');
    const constraints = contentError?.constraints;

    expect(contentError).toBeDefined();
    expect(constraints).toEqual({
      minLength: 'content must be longer than or equal to 1 characters',
    });
  });

  it('should not validate with too long content', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'A'.repeat(1001); // More than 1000 characters
    dto.user = 'John Doe';

    const errors = await validate(dto);
    const contentError = errors.find((error) => error.property === 'content');
    const constraints = contentError?.constraints;

    expect(contentError).toBeDefined();
    expect(constraints).toEqual({
      maxLength: 'content must be shorter than or equal to 1000 characters',
    });
  });

  it('should not validate with missing user', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'Great comment content';

    const errors = await validate(dto);
    const userError = errors.find((error) => error.property === 'user');

    expect(userError).toBeDefined();
  });

  it('should not validate with short user name', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'Great comment content';
    dto.user = 'A'; // Less than 2 characters

    const errors = await validate(dto);
    const userError = errors.find((error) => error.property === 'user');
    const constraints = userError?.constraints;

    expect(userError).toBeDefined();
    expect(constraints).toEqual({
      minLength: 'user must be longer than or equal to 2 characters',
    });
  });

  it('should not validate with long user name', async () => {
    const dto = new CreateCommentDto();
    dto.content = 'Great comment content';
    dto.user = 'A'.repeat(101); // More than 100 characters

    const errors = await validate(dto);
    const userError = errors.find((error) => error.property === 'user');
    const constraints = userError?.constraints;

    expect(userError).toBeDefined();
    expect(constraints).toEqual({
      maxLength: 'user must be shorter than or equal to 100 characters',
    });
  });
});
