import { UserEntity } from './user.entity';

describe('user.entity.spec', () => {
  it('should create a user entity instance', () => {
    const user = new UserEntity();

    expect(user).toBeInstanceOf(UserEntity);
  });

  it('should have these properties', () => {
    const user = new UserEntity();

    user.id = 'user-uuid-123';
    user.email = 'test@example.com';
    user.password = 'hashedPassword123';
    user.fullName = 'Test User';
    user.isActive = true;
    user.roles = ['user', 'admin'];

    expect(JSON.stringify(user)).toEqual(
      '{"id":"user-uuid-123","email":"test@example.com","password":"hashedPassword123","fullName":"Test User","isActive":true,"roles":["user","admin"]}',
    );
  });

  it('should have default values for some properties', () => {
    const user = new UserEntity();

    user.id = 'user-uuid-456';
    user.email = 'default@example.com';
    user.fullName = 'Default User';

    // Note: Default values are typically set by the database/TypeORM
    // In entity tests, we mainly verify structure
    expect(user.id).toBe('user-uuid-456');
    expect(user.email).toBe('default@example.com');
    expect(user.fullName).toBe('Default User');
    expect(user.password).toBeUndefined();
    expect(user.isActive).toBeUndefined(); // Will be set by database default
    expect(user.roles).toBeUndefined(); // Will be set by database default
  });

  it('should allow optional password field', () => {
    const user = new UserEntity();

    user.id = 'user-uuid-789';
    user.email = 'nopass@example.com';
    user.fullName = 'No Password User';
    user.isActive = true;
    user.roles = ['user'];
    // password is intentionally not set

    expect(user.password).toBeUndefined();
    expect(user.id).toBe('user-uuid-789');
    expect(user.email).toBe('nopass@example.com');
    expect(user.fullName).toBe('No Password User');
    expect(user.isActive).toBe(true);
    expect(user.roles).toEqual(['user']);
  });

  it('should handle array of roles', () => {
    const user = new UserEntity();

    user.id = 'user-uuid-multi-role';
    user.email = 'multirole@example.com';
    user.fullName = 'Multi Role User';
    user.isActive = true;
    user.roles = ['user', 'admin', 'moderator'];

    expect(Array.isArray(user.roles)).toBe(true);
    expect(user.roles).toHaveLength(3);
    expect(user.roles).toContain('user');
    expect(user.roles).toContain('admin');
    expect(user.roles).toContain('moderator');
  });

  it('should handle boolean isActive field', () => {
    const activeUser = new UserEntity();
    const inactiveUser = new UserEntity();

    activeUser.id = 'active-user';
    activeUser.email = 'active@example.com';
    activeUser.fullName = 'Active User';
    activeUser.isActive = true;

    inactiveUser.id = 'inactive-user';
    inactiveUser.email = 'inactive@example.com';
    inactiveUser.fullName = 'Inactive User';
    inactiveUser.isActive = false;

    expect(activeUser.isActive).toBe(true);
    expect(inactiveUser.isActive).toBe(false);
    expect(typeof activeUser.isActive).toBe('boolean');
    expect(typeof inactiveUser.isActive).toBe('boolean');
  });
});