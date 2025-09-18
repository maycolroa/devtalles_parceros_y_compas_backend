import { PostEntity } from './post.entity';
import { CategoryEntity } from './category.entity';
import { CommentEntity } from './comment.entity';
import { LikeEntity } from './like.entity';
import { PostStatus } from '../enums';

describe('PostEntity', () => {
  it('should create a PostEntity instance', () => {
    const post = new PostEntity();

    expect(post).toBeInstanceOf(PostEntity);
  });

  it('should have all required properties', () => {
    const post = new PostEntity();

    post.id = 1;
    post.title = 'Test Post';
    post.slug = 'test-post';
    post.content = 'This is test content';
    post.excerpt = 'Test excerpt';
    post.featuredImage = 'https://example.com/image.jpg';
    post.status = PostStatus.PUBLISHED;
    post.isFeatured = true;
    post.isActive = true;
    post.viewsCount = 100;
    post.authorId = 1;
    post.publishedAt = new Date('2023-01-01');
    post.categories = [];
    post.comments = [];
    post.likes = [];
    post.createdAt = new Date('2023-01-01');
    post.updatedAt = new Date('2023-01-02');

    expect(post.id).toBe(1);
    expect(post.title).toBe('Test Post');
    expect(post.slug).toBe('test-post');
    expect(post.content).toBe('This is test content');
    expect(post.excerpt).toBe('Test excerpt');
    expect(post.featuredImage).toBe('https://example.com/image.jpg');
    expect(post.status).toBe(PostStatus.PUBLISHED);
    expect(post.isFeatured).toBe(true);
    expect(post.isActive).toBe(true);
    expect(post.viewsCount).toBe(100);
    expect(post.authorId).toBe(1);
    expect(post.publishedAt).toEqual(new Date('2023-01-01'));
    expect(post.categories).toEqual([]);
    expect(post.comments).toEqual([]);
    expect(post.likes).toEqual([]);
  });

  it('should have default values when explicitly set', () => {
    const post = new PostEntity();

    // TypeORM defaults are applied at database level, not at entity instantiation
    // These would be the default values when saved to database
    post.status = PostStatus.DRAFT;
    post.isFeatured = false;
    post.isActive = true;
    post.viewsCount = 0;

    expect(post.status).toBe(PostStatus.DRAFT);
    expect(post.isFeatured).toBe(false);
    expect(post.isActive).toBe(true);
    expect(post.viewsCount).toBe(0);
  });

  describe('likesCount getter', () => {
    it('should return 0 when likes is undefined', () => {
      const post = new PostEntity();

      expect(post.likesCount).toBe(0);
    });

    it('should return 0 when likes array is empty', () => {
      const post = new PostEntity();
      post.likes = [];

      expect(post.likesCount).toBe(0);
    });

    it('should return correct count when likes exist', () => {
      const post = new PostEntity();
      const like1 = new LikeEntity();
      const like2 = new LikeEntity();
      const like3 = new LikeEntity();

      like1.id = 1;
      like2.id = 2;
      like3.id = 3;

      post.likes = [like1, like2, like3];

      expect(post.likesCount).toBe(3);
    });
  });

  describe('commentsCount getter', () => {
    it('should return 0 when comments is undefined', () => {
      const post = new PostEntity();

      expect(post.commentsCount).toBe(0);
    });

    it('should return 0 when comments array is empty', () => {
      const post = new PostEntity();
      post.comments = [];

      expect(post.commentsCount).toBe(0);
    });

    it('should return correct count when comments exist', () => {
      const post = new PostEntity();
      const comment1 = new CommentEntity();
      const comment2 = new CommentEntity();

      comment1.id = 1;
      comment2.id = 2;

      post.comments = [comment1, comment2];

      expect(post.commentsCount).toBe(2);
    });
  });

  describe('isPublished getter', () => {
    it('should return true when status is PUBLISHED', () => {
      const post = new PostEntity();
      post.status = PostStatus.PUBLISHED;

      expect(post.isPublished).toBe(true);
    });

    it('should return false when status is DRAFT', () => {
      const post = new PostEntity();
      post.status = PostStatus.DRAFT;

      expect(post.isPublished).toBe(false);
    });

    it('should return false when status is ARCHIVED', () => {
      const post = new PostEntity();
      post.status = PostStatus.ARCHIVED;

      expect(post.isPublished).toBe(false);
    });
  });

  it('should support relationships with categories', () => {
    const post = new PostEntity();
    const category1 = new CategoryEntity();
    const category2 = new CategoryEntity();

    category1.id = 1;
    category1.name = 'Technology';
    category2.id = 2;
    category2.name = 'Programming';

    post.categories = [category1, category2];

    expect(post.categories).toHaveLength(2);
    expect(post.categories[0]).toBeInstanceOf(CategoryEntity);
    expect(post.categories[1]).toBeInstanceOf(CategoryEntity);
    expect(post.categories[0].name).toBe('Technology');
    expect(post.categories[1].name).toBe('Programming');
  });

  it('should support relationships with comments and likes', () => {
    const post = new PostEntity();
    const comment = new CommentEntity();
    const like = new LikeEntity();

    comment.id = 1;
    comment.content = 'Great post!';
    like.id = 1;
    like.user = 'john@example.com';

    post.comments = [comment];
    post.likes = [like];

    expect(post.comments).toHaveLength(1);
    expect(post.likes).toHaveLength(1);
    expect(post.comments[0]).toBeInstanceOf(CommentEntity);
    expect(post.likes[0]).toBeInstanceOf(LikeEntity);
    expect(post.commentsCount).toBe(1);
    expect(post.likesCount).toBe(1);
  });

  it('should handle nullable fields correctly', () => {
    const post = new PostEntity();

    expect(post.excerpt).toBeUndefined();
    expect(post.featuredImage).toBeUndefined();
    expect(post.authorId).toBeUndefined();
    expect(post.publishedAt).toBeUndefined();
  });
});
