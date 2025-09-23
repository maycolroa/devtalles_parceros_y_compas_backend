import { validate } from 'class-validator';

import { CreatePostDto } from './create-post.dto';
import { PostStatus } from '../../enums';

describe('create-post.dto.spec', () => {
  it('should validate with valid data', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Post Title';
    dto.content = 'This is valid content for the post';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with all optional fields', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Complete Post Title';
    dto.content = 'This is the main content';
    dto.excerpt = 'Short excerpt';
    dto.featuredImage = 'https://example.com/image.jpg';
    dto.status = PostStatus.PUBLISHED;
    dto.isFeatured = true;
    dto.categoryIds = [1, 2, 3];

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with missing title', async () => {
    const dto = new CreatePostDto();
    dto.content = 'Content without title';

    const errors = await validate(dto);
    const titleError = errors.find((error) => error.property === 'title');

    expect(titleError).toBeDefined();
  });

  it('should not validate with short title', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Hi'; // Less than 5 characters
    dto.content = 'Valid content';

    const errors = await validate(dto);
    const titleError = errors.find((error) => error.property === 'title');
    const constraints = titleError?.constraints;

    expect(titleError).toBeDefined();
    expect(constraints).toEqual({
      minLength: 'title must be longer than or equal to 5 characters',
    });
  });

  it('should not validate with long title', async () => {
    const dto = new CreatePostDto();
    dto.title = 'A'.repeat(256); // More than 255 characters
    dto.content = 'Valid content';

    const errors = await validate(dto);
    const titleError = errors.find((error) => error.property === 'title');
    const constraints = titleError?.constraints;

    expect(titleError).toBeDefined();
    expect(constraints).toEqual({
      maxLength: 'title must be shorter than or equal to 255 characters',
    });
  });

  it('should not validate with missing content', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';

    const errors = await validate(dto);
    const contentError = errors.find((error) => error.property === 'content');

    expect(contentError).toBeDefined();
  });

  it('should not validate with long excerpt', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';
    dto.content = 'Valid content';
    dto.excerpt = 'A'.repeat(501); // More than 500 characters

    const errors = await validate(dto);
    const excerptError = errors.find((error) => error.property === 'excerpt');
    const constraints = excerptError?.constraints;

    expect(excerptError).toBeDefined();
    expect(constraints).toEqual({
      maxLength: 'excerpt must be shorter than or equal to 500 characters',
    });
  });

  it('should not validate with invalid URL for featured image', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';
    dto.content = 'Valid content';
    dto.featuredImage = 'not-a-valid-url';

    const errors = await validate(dto);
    const imageError = errors.find(
      (error) => error.property === 'featuredImage',
    );
    const constraints = imageError?.constraints;

    expect(imageError).toBeDefined();
    expect(constraints).toEqual({
      isUrl: 'featuredImage must be a URL address',
    });
  });

  it('should not validate with invalid status', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';
    dto.content = 'Valid content';
    dto.status = 'INVALID_STATUS' as PostStatus;

    const errors = await validate(dto);
    const statusError = errors.find((error) => error.property === 'status');

    expect(statusError).toBeDefined();
  });

  it('should not validate with invalid categoryIds', async () => {
    const dto = new CreatePostDto();
    dto.title = 'Valid Title';
    dto.content = 'Valid content';
    dto.categoryIds = ['not-a-number', 'another-string'] as unknown as number[];

    const errors = await validate(dto);
    const categoryError = errors.find(
      (error) => error.property === 'categoryIds',
    );

    expect(categoryError).toBeDefined();
  });

  it('should use default values', () => {
    const dto = new CreatePostDto();

    expect(dto.status).toBe(PostStatus.DRAFT);
    expect(dto.isFeatured).toBe(false);
  });
});
