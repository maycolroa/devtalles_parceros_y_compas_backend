import 'reflect-metadata';
import { validate } from 'class-validator';

import { CreatePostDto } from './create-post.dto';
import { PostStatus } from '../../enums';

describe('CreatePostDto', () => {
  it('should validate with minimal required data', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Post Title';
    dto.content = 'Valid post content with enough length.';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with all optional fields', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Complete Post Title';
    dto.content = 'Complete post content with all fields.';
    dto.excerpt = 'This is a valid excerpt for the post.';
    dto.featuredImage = 'https://example.com/image.jpg';
    dto.status = PostStatus.PUBLISHED;
    dto.isFeatured = true;
    dto.authorId = 1;
    dto.categoryIds = [1, 2, 3];

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with missing title', async () => {
    const dto = new CreatePostDto();
    dto.content = 'Valid content without title.';

    const errors = await validate(dto);
    const titleError = errors.find((error) => error.property === 'title');

    expect(titleError).toBeDefined();
    expect(titleError?.constraints).toEqual({
      isString: 'title must be a string',
      maxLength: 'title must be shorter than or equal to 255 characters',
      minLength: 'title must be longer than or equal to 5 characters',
    });
  });

  it('should not validate with missing content', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';

    const errors = await validate(dto);
    const contentError = errors.find((error) => error.property === 'content');

    expect(contentError).toBeDefined();
    expect(contentError?.constraints).toEqual({
      isString: 'content must be a string',
    });
  });

  it('should not validate with title too short', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Hi'; // Less than 5 characters
    dto.content = 'Valid content.';

    const errors = await validate(dto);
    const titleError = errors.find((error) => error.property === 'title');

    expect(titleError).toBeDefined();
    expect(titleError?.constraints).toEqual({
      minLength: 'title must be longer than or equal to 5 characters',
    });
  });

  it('should not validate with title too long', async () => {
    const dto = new CreatePostDto();
    dto.title = 'x'.repeat(256); // More than 255 characters
    dto.content = 'Valid content.';

    const errors = await validate(dto);
    const titleError = errors.find((error) => error.property === 'title');

    expect(titleError).toBeDefined();
    expect(titleError?.constraints).toEqual({
      maxLength: 'title must be shorter than or equal to 255 characters',
    });
  });

  it('should not validate with excerpt too long', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';
    dto.content = 'Valid content.';
    dto.excerpt = 'x'.repeat(501); // More than 500 characters

    const errors = await validate(dto);
    const excerptError = errors.find((error) => error.property === 'excerpt');

    expect(excerptError).toBeDefined();
    expect(excerptError?.constraints).toEqual({
      maxLength: 'excerpt must be shorter than or equal to 500 characters',
    });
  });

  it('should not validate with invalid featuredImage URL', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';
    dto.content = 'Valid content.';
    dto.featuredImage = 'not-a-valid-url';

    const errors = await validate(dto);
    const imageError = errors.find(
      (error) => error.property === 'featuredImage',
    );

    expect(imageError).toBeDefined();
    expect(imageError?.constraints).toEqual({
      isUrl: 'featuredImage must be a URL address',
    });
  });

  it('should not validate with invalid status enum', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';
    dto.content = 'Valid content.';
    dto.status = 'INVALID_STATUS' as PostStatus;

    const errors = await validate(dto);
    const statusError = errors.find((error) => error.property === 'status');

    expect(statusError).toBeDefined();
    expect(statusError?.constraints).toEqual({
      isEnum: `status must be one of the following values: ${Object.values(PostStatus).join(', ')}`,
    });
  });

  it('should not validate with non-boolean isFeatured', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';
    dto.content = 'Valid content.';
    dto.isFeatured = 'true' as unknown as boolean;

    const errors = await validate(dto);
    const featuredError = errors.find(
      (error) => error.property === 'isFeatured',
    );

    expect(featuredError).toBeDefined();
    expect(featuredError?.constraints).toEqual({
      isBoolean: 'isFeatured must be a boolean value',
    });
  });

  it('should not validate with non-number authorId', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';
    dto.content = 'Valid content.';
    dto.authorId = 'not-a-number' as unknown as number;

    const errors = await validate(dto);
    const authorError = errors.find((error) => error.property === 'authorId');

    expect(authorError).toBeDefined();
    expect(authorError?.constraints).toEqual({
      isNumber:
        'authorId must be a number conforming to the specified constraints',
    });
  });

  it('should not validate with invalid categoryIds array', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';
    dto.content = 'Valid content.';
    dto.categoryIds = ['not', 'numbers'] as unknown as number[];

    const errors = await validate(dto);
    const categoryError = errors.find(
      (error) => error.property === 'categoryIds',
    );

    expect(categoryError).toBeDefined();
    expect(categoryError?.constraints).toEqual({
      isNumber:
        'each value in categoryIds must be a number conforming to the specified constraints',
    });
  });

  it('should use default values correctly', () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';
    dto.content = 'Valid content.';

    expect(dto.status).toBe(PostStatus.DRAFT);
    expect(dto.isFeatured).toBe(false);
  });
});
