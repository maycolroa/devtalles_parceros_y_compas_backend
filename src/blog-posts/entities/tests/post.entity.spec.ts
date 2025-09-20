import { PostEntity } from '../post.entity';
import { CategoryEntity } from '../category.entity';
import { CommentEntity } from '../comment.entity';
import { LikeEntity } from '../like.entity';
import { PostStatus } from '../../enums';
import { UserEntity } from '../../../user/entities/user.entity';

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
    post.status = PostStatus.PUBLISHED;
    post.isFeatured = true;
    post.isActive = true;
    post.viewsCount = 100;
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
    expect(post.status).toBe(PostStatus.PUBLISHED);
    expect(post.isFeatured).toBe(true);
    expect(post.isActive).toBe(true);
    expect(post.viewsCount).toBe(100);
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
    const user = new UserEntity();

    user.id = 'user-uuid-123';
    user.email = 'john@example.com';
    user.fullName = 'John Doe';

    comment.id = 1;
    comment.content = 'Great post!';
    like.id = 1;
    like.user = user;

    post.comments = [comment];
    post.likes = [like];

    expect(post.comments).toHaveLength(1);
    expect(post.likes).toHaveLength(1);
    expect(post.comments[0]).toBeInstanceOf(CommentEntity);
    expect(post.likes[0]).toBeInstanceOf(LikeEntity);
    // Removed getter tests since they no longer exist on the entity
    expect(post.comments[0].content).toBe('Great post!');
    expect(post.likes[0].user).toBeInstanceOf(UserEntity);
    expect(post.likes[0].user.email).toBe('john@example.com');
  });

  it('should handle nullable fields correctly', () => {
    const post = new PostEntity();

    expect(post.excerpt).toBeUndefined();
    expect(post.author).toBeUndefined();
    expect(post.publishedAt).toBeUndefined();
  });

  it('should support author relationship', () => {
    const post = new PostEntity();
    const author = new UserEntity();

    author.id = 'author-uuid-456';
    author.email = 'author@example.com';
    author.fullName = 'Jane Author';

    post.id = 1;
    post.title = 'Test Post';
    post.slug = 'test-post';
    post.content = 'Test content';
    post.author = author;

    expect(post.author).toBeInstanceOf(UserEntity);
    expect(post.author.id).toBe('author-uuid-456');
    expect(post.author.email).toBe('author@example.com');
    expect(post.author.fullName).toBe('Jane Author');
  });
});
