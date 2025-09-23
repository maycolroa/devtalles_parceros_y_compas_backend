import { IUser } from './user.interface';

describe('user.interface.spec', () => {
  it('should create a user instance', () => {
    const user = new IUser();

    expect(user).toBeInstanceOf(IUser);
  });

  it('should have these properties', () => {
    const user = new IUser();

    user.id = 'user-123';
    user.email = 'test@example.com';
    user.fullName = 'Test User';

    expect(JSON.stringify(user)).toEqual(
      '{"id":"user-123","email":"test@example.com","fullName":"Test User"}',
    );
  });
});
