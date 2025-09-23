import { generateSlug, generateUniqueSlug } from './slug.util';

describe('slug.util.spec', () => {
  describe('generateSlug', () => {
    it('should convert text to lowercase', () => {
      const result = generateSlug('HELLO WORLD');

      expect(result).toBe('hello-world');
    });

    it('should replace spaces with dashes', () => {
      const result = generateSlug('hello world test');

      expect(result).toBe('hello-world-test');
    });

    it('should remove accents and special characters', () => {
      const result = generateSlug('Café & Niño @ España');

      expect(result).toBe('cafe-nino-espana');
    });

    it('should handle multiple spaces and dashes', () => {
      const result = generateSlug('hello   world---test');

      expect(result).toBe('hello-world-test');
    });

    it('should trim leading and trailing whitespace', () => {
      const result = generateSlug('  hello world  ');

      expect(result).toBe('hello-world');
    });

    it('should remove leading and trailing dashes', () => {
      const result = generateSlug('---hello world---');

      expect(result).toBe('hello-world');
    });

    it('should handle empty string', () => {
      const result = generateSlug('');

      expect(result).toBe('');
    });

    it('should handle special characters and numbers', () => {
      const result = generateSlug('Test 123! @#$ 456');

      expect(result).toBe('test-123-456');
    });

    it('should handle unicode characters with accents', () => {
      const result = generateSlug('José María Azñar Ñoño');

      expect(result).toBe('jose-maria-aznar-nono');
    });
  });

  describe('generateUniqueSlug', () => {
    it('should return original slug if it does not exist', async () => {
      const checkExistence = jest.fn().mockResolvedValue(false);
      const result = await generateUniqueSlug('test-slug', checkExistence);

      expect(result).toBe('test-slug');
      expect(checkExistence).toHaveBeenCalledWith('test-slug');
      expect(checkExistence).toHaveBeenCalledTimes(1);
    });

    it('should append counter if slug exists', async () => {
      const checkExistence = jest
        .fn()
        .mockResolvedValueOnce(true) // test-slug exists
        .mockResolvedValueOnce(false); // test-slug-1 does not exist

      const result = await generateUniqueSlug('test-slug', checkExistence);

      expect(result).toBe('test-slug-1');
      expect(checkExistence).toHaveBeenCalledWith('test-slug');
      expect(checkExistence).toHaveBeenCalledWith('test-slug-1');
      expect(checkExistence).toHaveBeenCalledTimes(2);
    });

    it('should increment counter until finding unique slug', async () => {
      const checkExistence = jest
        .fn()
        .mockResolvedValueOnce(true) // test-slug exists
        .mockResolvedValueOnce(true) // test-slug-1 exists
        .mockResolvedValueOnce(true) // test-slug-2 exists
        .mockResolvedValueOnce(false); // test-slug-3 does not exist

      const result = await generateUniqueSlug('test-slug', checkExistence);

      expect(result).toBe('test-slug-3');
      expect(checkExistence).toHaveBeenCalledTimes(4);
    });

    it('should handle async function that throws error', async () => {
      const checkExistence = jest
        .fn()
        .mockRejectedValue(new Error('Database error'));

      await expect(
        generateUniqueSlug('test-slug', checkExistence),
      ).rejects.toThrow('Database error');
    });
  });
});