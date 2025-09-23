import { JwtPayload } from './jwt-payload.interface';

describe('jwt-payload.interface.spec', () => {
  it('should create a jwt payload structure', () => {
    const payload: JwtPayload = {
      id: 'user-uuid-123',
    };

    expect(payload).toBeDefined();
    expect(typeof payload).toBe('object');
    expect(payload.id).toBe('user-uuid-123');
  });

  it('should have these properties', () => {
    const payload: JwtPayload = {
      id: 'jwt-user-456',
    };

    expect(JSON.stringify(payload)).toEqual('{"id":"jwt-user-456"}');
  });

  it('should enforce string type for id property', () => {
    const payload: JwtPayload = {
      id: 'string-id-789',
    };

    expect(typeof payload.id).toBe('string');
    expect(payload.id).toBe('string-id-789');
  });

  it('should work with uuid format ids', () => {
    const payload: JwtPayload = {
      id: '550e8400-e29b-41d4-a716-446655440000',
    };

    expect(payload.id).toBe('550e8400-e29b-41d4-a716-446655440000');
    expect(payload.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it('should be minimal interface with only id property', () => {
    const payload: JwtPayload = {
      id: 'minimal-test',
    };

    const keys = Object.keys(payload);
    expect(keys).toHaveLength(1);
    expect(keys[0]).toBe('id');
  });
});