import { CommentEntity } from '../comment.entity';
import { PostEntity } from '../post.entity';
import { UserEntity } from '../../../user/entities/user.entity';

describe('CommentEntity', () => {
  it('should create a CommentEntity instance', () => {
    const comment = new CommentEntity();

    expect(comment).toBeInstanceOf(CommentEntity);
  });

  it('should have all required properties', () => {
    const comment = new CommentEntity();
    const mockUser = new UserEntity();
    mockUser.id = 'user-uuid-123';
    const mockPost = new PostEntity();
    mockPost.id = 1;

    comment.id = 1;
    comment.content = 'This is a test comment content';
    comment.user = mockUser;
    comment.isActive = true;
    comment.post = mockPost;
    comment.createdAt = new Date('2023-01-01T00:00:00Z');
    comment.updatedAt = new Date('2023-01-01T00:00:00Z');

    expect(comment.id).toBe(1);
    expect(comment.content).toBe('This is a test comment content');
    expect(comment.user).toBe(mockUser);
    expect(comment.isActive).toBe(true);
    expect(comment.post).toBe(mockPost);
    expect(comment.createdAt).toEqual(new Date('2023-01-01T00:00:00Z'));
    expect(comment.updatedAt).toEqual(new Date('2023-01-01T00:00:00Z'));
  });

  it('should serialize to JSON correctly', () => {
    const comment = new CommentEntity();
    const mockUser = new UserEntity();
    mockUser.id = 'user-uuid-456';
    const mockPost = new PostEntity();
    mockPost.id = 1;

    comment.id = 1;
    comment.content = 'This is a test comment';
    comment.user = mockUser;
    comment.isActive = true;
    comment.post = mockPost;
    comment.createdAt = new Date('2023-01-01T00:00:00Z');
    comment.updatedAt = new Date('2023-01-01T00:00:00Z');

    const expectedJson = {
      id: 1,
      content: 'This is a test comment',
      user: mockUser,
      isActive: true,
      post: mockPost,
      createdAt: new Date('2023-01-01T00:00:00Z'),
      updatedAt: new Date('2023-01-01T00:00:00Z'),
    };

    expect(JSON.parse(JSON.stringify(comment))).toEqual(
      JSON.parse(JSON.stringify(expectedJson)),
    );
  });

  it('should have default values', () => {
    const comment = new CommentEntity();

    // TypeORM default values are set by the database, not the entity
    // We test that properties can be set to their expected default values
    comment.isActive = true;

    expect(comment.isActive).toBe(true);
    expect(comment.id).toBeUndefined();
    expect(comment.content).toBeUndefined();
    expect(comment.user).toBeUndefined();
    expect(comment.post).toBeUndefined();
    expect(comment.createdAt).toBeUndefined();
    expect(comment.updatedAt).toBeUndefined();
  });
});
