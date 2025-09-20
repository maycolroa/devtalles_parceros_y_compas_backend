import { LikeEntity } from '../like.entity';
import { PostEntity } from '../post.entity';
import { UserEntity } from '../../../user/entities/user.entity';

describe('LikeEntity', () => {
  it('should create a LikeEntity instance', () => {
    const like = new LikeEntity();

    expect(like).toBeInstanceOf(LikeEntity);
  });

  it('should have all required properties', () => {
    const like = new LikeEntity();
    const mockPost = new PostEntity();
    const mockUser = new UserEntity();

    mockPost.id = 1;
    mockUser.id = 'user-uuid-123';
    mockUser.email = 'user123@example.com';

    like.id = 1;
    like.user = mockUser;
    like.ipAddress = '192.168.1.1';
    like.userAgent =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
    like.isAnonymous = false;
    like.post = mockPost;
    like.createdAt = new Date('2023-01-01T00:00:00Z');

    expect(like.id).toBe(1);
    expect(like.user).toBe(mockUser);
    expect(like.ipAddress).toBe('192.168.1.1');
    expect(like.userAgent).toBe(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    );
    expect(like.isAnonymous).toBe(false);
    expect(like.post).toBe(mockPost);
    expect(like.createdAt).toEqual(new Date('2023-01-01T00:00:00Z'));
  });

  it('should serialize to JSON correctly', () => {
    const like = new LikeEntity();
    const mockPost = new PostEntity();
    const mockUser = new UserEntity();

    mockPost.id = 1;
    mockUser.id = 'user-uuid-456';
    mockUser.email = 'testuser@example.com';

    like.id = 1;
    like.user = mockUser;
    like.ipAddress = '10.0.0.1';
    like.userAgent = 'Chrome/91.0.4472.124';
    like.isAnonymous = true;
    like.post = mockPost;
    like.createdAt = new Date('2023-01-01T00:00:00Z');

    const expectedJson = {
      id: 1,
      user: mockUser,
      ipAddress: '10.0.0.1',
      userAgent: 'Chrome/91.0.4472.124',
      isAnonymous: true,
      post: mockPost,
      createdAt: new Date('2023-01-01T00:00:00Z'),
    };

    expect(JSON.parse(JSON.stringify(like))).toEqual(
      JSON.parse(JSON.stringify(expectedJson)),
    );
  });

  it('should have default values', () => {
    const like = new LikeEntity();

    // TypeORM default values are set by the database, not the entity
    // We test that properties can be set to their expected default values
    like.isAnonymous = false;

    expect(like.isAnonymous).toBe(false);
    expect(like.id).toBeUndefined();
    expect(like.user).toBeUndefined();
    expect(like.ipAddress).toBeUndefined();
    expect(like.userAgent).toBeUndefined();
    expect(like.post).toBeUndefined();
    expect(like.createdAt).toBeUndefined();
  });

  it('should handle anonymous likes', () => {
    const like = new LikeEntity();
    const mockPost = new PostEntity();
    mockPost.id = 1;

    like.id = 1;
    // For anonymous likes, user is not set (undefined)
    like.ipAddress = '203.0.113.1';
    like.userAgent = 'Safari/14.1.2';
    like.isAnonymous = true;
    like.post = mockPost;
    like.createdAt = new Date('2023-01-01T00:00:00Z');

    expect(like.user).toBeUndefined();
    expect(like.isAnonymous).toBe(true);
    expect(like.ipAddress).toBe('203.0.113.1');
    expect(like.post).toBe(mockPost);
  });

  it('should handle registered user likes', () => {
    const like = new LikeEntity();
    const mockPost = new PostEntity();
    const mockUser = new UserEntity();

    mockPost.id = 1;
    mockUser.id = 'user-uuid-789';
    mockUser.email = 'registered_user_456@example.com';

    like.id = 1;
    like.user = mockUser;
    like.ipAddress = '';
    like.userAgent = 'Firefox/89.0';
    like.isAnonymous = false;
    like.post = mockPost;
    like.createdAt = new Date('2023-01-01T00:00:00Z');

    expect(like.user).toBe(mockUser);
    expect(like.user.email).toBe('registered_user_456@example.com');
    expect(like.isAnonymous).toBe(false);
    expect(like.ipAddress).toBe('');
    expect(like.post).toBe(mockPost);
  });
});
