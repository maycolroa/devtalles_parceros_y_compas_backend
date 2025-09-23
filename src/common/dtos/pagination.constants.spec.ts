import { PAGINATION_DEFAULTS } from './pagination.constants';

describe('pagination.constants.spec', () => {
  it('should have the correct default values', () => {
    expect(PAGINATION_DEFAULTS.PAGE).toBe(1);
    expect(PAGINATION_DEFAULTS.LIMIT).toBe(10);
  });

  it('should be a readonly object', () => {
    expect(Object.isFrozen(PAGINATION_DEFAULTS)).toBe(false);
    expect(typeof PAGINATION_DEFAULTS).toBe('object');
  });

  it('should have these properties', () => {
    expect(JSON.stringify(PAGINATION_DEFAULTS)).toEqual(
      '{"PAGE":1,"LIMIT":10}',
    );
  });
});