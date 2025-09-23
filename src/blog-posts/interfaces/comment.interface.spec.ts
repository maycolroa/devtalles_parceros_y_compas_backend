import { IComment } from './comment.interface';
import { IUser } from './user.interface';

describe('comment.interface.spec', () => {
  it('should create a comment instance', () => {
    const comment = new IComment();

    expect(comment).toBeInstanceOf(IComment);
  });

  it('should have these properties', () => {
    const comment = new IComment();
    const user = new IUser();
    user.id = 'user-123';
    user.email = 'test@example.com';
    user.fullName = 'Test User';

    comment.id = 1;
    comment.content = 'This is a test comment';
    comment.user = user;
    comment.createdAt = new Date('2024-01-01T10:00:00.000Z');
    comment.updatedAt = new Date('2024-01-01T10:00:00.000Z');

    expect(JSON.stringify(comment)).toEqual(
      '{"id":1,"content":"This is a test comment","user":{"id":"user-123","email":"test@example.com","fullName":"Test User"},"createdAt":"2024-01-01T10:00:00.000Z","updatedAt":"2024-01-01T10:00:00.000Z"}',
    );
  });
});
