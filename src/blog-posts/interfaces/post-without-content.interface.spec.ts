import { IPostWithoutContent } from './post-without-content.interface';
import { IUser } from './user.interface';
import { ICategory } from './category.interface';
import { PostStatus } from '../enums';

describe('post-without-content.interface.spec', () => {
  it('should create a post without content instance', () => {
    const post = new IPostWithoutContent();

    expect(post).toBeInstanceOf(IPostWithoutContent);
  });

  it('should have these properties', () => {
    const user = new IUser();
    user.id = 'user-123';
    user.email = 'test@example.com';
    user.fullName = 'Test User';

    const category = new ICategory();
    category.id = 1;
    category.name = 'Technology';
    category.slug = 'technology';
    category.color = '#FF5733';
    category.postsCount = 25;

    const post = new IPostWithoutContent();
    post.author = user;
    post.categories = [category];
    post.commentsCount = 5;
    post.createdAt = new Date('2024-01-01T10:00:00.000Z');
    post.excerpt = 'This is an excerpt';
    post.featuredImage = 'https://example.com/image.jpg';
    post.id = 1;
    post.isFeatured = true;
    post.likesCount = 10;
    post.publishedAt = new Date('2024-01-01T12:00:00.000Z');
    post.slug = 'test-post';
    post.status = PostStatus.PUBLISHED;
    post.title = 'Test Post';
    post.updatedAt = new Date('2024-01-01T11:00:00.000Z');
    post.viewsCount = 100;

    expect(JSON.stringify(post)).toEqual(
      '{"author":{"id":"user-123","email":"test@example.com","fullName":"Test User"},"categories":[{"id":1,"name":"Technology","slug":"technology","color":"#FF5733","postsCount":25}],"commentsCount":5,"createdAt":"2024-01-01T10:00:00.000Z","excerpt":"This is an excerpt","featuredImage":"https://example.com/image.jpg","id":1,"isFeatured":true,"likesCount":10,"publishedAt":"2024-01-01T12:00:00.000Z","slug":"test-post","status":"PUBLISHED","title":"Test Post","updatedAt":"2024-01-01T11:00:00.000Z","viewsCount":100}',
    );
  });
});
