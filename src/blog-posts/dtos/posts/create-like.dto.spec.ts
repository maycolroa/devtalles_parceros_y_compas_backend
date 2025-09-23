import { validate } from 'class-validator';

import { CreateLikeDto } from './create-like.dto';

describe('create-like.dto.spec', () => {
  it('should validate with default values', async () => {
    const dto = new CreateLikeDto();

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with all fields', async () => {
    const dto = new CreateLikeDto();
    dto.ipAddress = '192.168.1.1';
    dto.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';
    dto.isAnonymous = false;

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with non-string ipAddress', async () => {
    const dto = new CreateLikeDto();
    dto.ipAddress = 12345 as unknown as string;

    const errors = await validate(dto);
    const ipError = errors.find((error) => error.property === 'ipAddress');

    expect(ipError).toBeDefined();
  });

  it('should not validate with non-string userAgent', async () => {
    const dto = new CreateLikeDto();
    dto.userAgent = 12345 as unknown as string;

    const errors = await validate(dto);
    const userAgentError = errors.find(
      (error) => error.property === 'userAgent',
    );

    expect(userAgentError).toBeDefined();
  });

  it('should not validate with non-boolean isAnonymous', async () => {
    const dto = new CreateLikeDto();
    dto.isAnonymous = 'true' as unknown as boolean;

    const errors = await validate(dto);
    const isAnonymousError = errors.find(
      (error) => error.property === 'isAnonymous',
    );

    expect(isAnonymousError).toBeDefined();
  });

  it('should use default value for isAnonymous', () => {
    const dto = new CreateLikeDto();

    expect(dto.isAnonymous).toBe(true);
  });
});
