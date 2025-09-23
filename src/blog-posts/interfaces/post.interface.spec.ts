import { IPost } from './post.interface';
import { IUser } from './user.interface';
import { ICategory } from './category.interface';
import { PostStatus } from '../enums';

describe('post.interface.spec', () => {
  it('should create a post instance', () => {
    const post: IPost = {
      author: new IUser(),
      categories: [],
      commentsCount: 0,
      content: '',
      createdAt: new Date(),
      excerpt: '',
      featuredImage: undefined,
      id: 0,
      isActive: true,
      isFeatured: false,
      likesCount: 0,
      publishedAt: null,
      slug: '',
      status: PostStatus.DRAFT,
      title: '',
      updatedAt: new Date(),
      viewsCount: 0,
    };

    expect(post).toBeDefined();
    expect(typeof post).toBe('object');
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

    const post: IPost = {
      author: user,
      categories: [category],
      commentsCount: 5,
      content: 'This is the post content',
      createdAt: new Date('2024-01-01T10:00:00.000Z'),
      excerpt: 'This is an excerpt',
      featuredImage: 'https://example.com/image.jpg',
      id: 1,
      isActive: true,
      isFeatured: true,
      likesCount: 10,
      publishedAt: new Date('2024-01-01T12:00:00.000Z'),
      slug: 'test-post',
      status: PostStatus.PUBLISHED,
      title: 'Test Post',
      updatedAt: new Date('2024-01-01T11:00:00.000Z'),
      viewsCount: 100,
    };

    expect(JSON.stringify(post)).toEqual(
      '{"author":{"id":"user-123","email":"test@example.com","fullName":"Test User"},"categories":[{"id":1,"name":"Technology","slug":"technology","color":"#FF5733","postsCount":25}],"commentsCount":5,"content":"This is the post content","createdAt":"2024-01-01T10:00:00.000Z","excerpt":"This is an excerpt","featuredImage":"https://example.com/image.jpg","id":1,"isActive":true,"isFeatured":true,"likesCount":10,"publishedAt":"2024-01-01T12:00:00.000Z","slug":"test-post","status":"PUBLISHED","title":"Test Post","updatedAt":"2024-01-01T11:00:00.000Z","viewsCount":100}',
    );
  });
});
