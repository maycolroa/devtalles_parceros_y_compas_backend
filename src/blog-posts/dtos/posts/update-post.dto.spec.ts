import { validate } from 'class-validator';

import { UpdatePostDto } from './update-post.dto';
import { PostStatus } from '../../enums';

describe('update-post.dto.spec', () => {
  it('should validate with valid data', async () => {
    const dto = new UpdatePostDto();
    dto.title = 'Updated Post Title';
    dto.content = 'Updated content for the post';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with all fields', async () => {
    const dto = new UpdatePostDto();
    dto.title = 'Complete Updated Post';
    dto.content = 'Updated main content';
    dto.excerpt = 'Updated excerpt';
    dto.featuredImage = 'https://example.com/new-image.jpg';
    dto.status = PostStatus.PUBLISHED;
    dto.isFeatured = true;
    dto.categoryIds = [1, 2];
    dto.slug = 'custom-slug';
    dto.publishedAt = new Date();

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with empty object (all fields optional)', async () => {
    const dto = new UpdatePostDto();

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with short title', async () => {
    const dto = new UpdatePostDto();
    dto.title = 'Hi'; // Less than 5 characters

    const errors = await validate(dto);
    const titleError = errors.find((error) => error.property === 'title');
    const constraints = titleError?.constraints;

    expect(titleError).toBeDefined();
    expect(constraints).toEqual({
      minLength: 'title must be longer than or equal to 5 characters',
    });
  });

  it('should not validate with long title', async () => {
    const dto = new UpdatePostDto();
    dto.title = 'A'.repeat(256); // More than 255 characters

    const errors = await validate(dto);
    const titleError = errors.find((error) => error.property === 'title');
    const constraints = titleError?.constraints;

    expect(titleError).toBeDefined();
    expect(constraints).toEqual({
      maxLength: 'title must be shorter than or equal to 255 characters',
    });
  });

  it('should not validate with long excerpt', async () => {
    const dto = new UpdatePostDto();
    dto.excerpt = 'A'.repeat(501); // More than 500 characters

    const errors = await validate(dto);
    const excerptError = errors.find((error) => error.property === 'excerpt');
    const constraints = excerptError?.constraints;

    expect(excerptError).toBeDefined();
    expect(constraints).toEqual({
      maxLength: 'excerpt must be shorter than or equal to 500 characters',
    });
  });

  it('should not validate with long slug', async () => {
    const dto = new UpdatePostDto();
    dto.slug = 'A'.repeat(501); // More than 500 characters

    const errors = await validate(dto);
    const slugError = errors.find((error) => error.property === 'slug');
    const constraints = slugError?.constraints;

    expect(slugError).toBeDefined();
    expect(constraints).toEqual({
      maxLength: 'slug must be shorter than or equal to 500 characters',
    });
  });

  it('should not validate with invalid URL for featured image', async () => {
    const dto = new UpdatePostDto();
    dto.featuredImage = 'invalid-url';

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
    const dto = new UpdatePostDto();
    dto.status = 'INVALID_STATUS' as PostStatus;

    const errors = await validate(dto);
    const statusError = errors.find((error) => error.property === 'status');

    expect(statusError).toBeDefined();
  });

  it('should not validate with invalid categoryIds', async () => {
    const dto = new UpdatePostDto();
    dto.categoryIds = ['not-a-number'] as unknown as number[];

    const errors = await validate(dto);
    const categoryError = errors.find(
      (error) => error.property === 'categoryIds',
    );

    expect(categoryError).toBeDefined();
  });
});
