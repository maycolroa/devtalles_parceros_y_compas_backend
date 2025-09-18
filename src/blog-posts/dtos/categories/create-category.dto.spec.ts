import 'reflect-metadata';
import { validate } from 'class-validator';

import { CreateCategoryDto } from './create-category.dto';

describe('CreateCategoryDto', () => {
  it('should validate with minimal required data', async () => {
    const dto = new CreateCategoryDto();
    dto.name = 'Tech';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with all optional fields', async () => {
    const dto = new CreateCategoryDto();
    dto.name = 'Technology';
    dto.description = 'All about technology and innovation.';
    dto.color = '#FF5733';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with missing name', async () => {
    const dto = new CreateCategoryDto();

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'name');

    expect(nameError).toBeDefined();
    expect(nameError?.constraints).toEqual({
      isString: 'name must be a string',
      maxLength: 'name must be shorter than or equal to 100 characters',
      minLength: 'name must be longer than or equal to 2 characters',
    });
  });

  it('should not validate with name too short', async () => {
    const dto = new CreateCategoryDto();
    dto.name = 'A'; // Less than 2 characters

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'name');

    expect(nameError).toBeDefined();
    expect(nameError?.constraints).toEqual({
      minLength: 'name must be longer than or equal to 2 characters',
    });
  });

  it('should not validate with name too long', async () => {
    const dto = new CreateCategoryDto();
    dto.name = 'x'.repeat(101); // More than 100 characters

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'name');

    expect(nameError).toBeDefined();
    expect(nameError?.constraints).toEqual({
      maxLength: 'name must be shorter than or equal to 100 characters',
    });
  });

  it('should not validate with description too long', async () => {
    const dto = new CreateCategoryDto();
    dto.name = 'Valid Name';
    dto.description = 'x'.repeat(501); // More than 500 characters

    const errors = await validate(dto);
    const descriptionError = errors.find(
      (error) => error.property === 'description',
    );

    expect(descriptionError).toBeDefined();
    expect(descriptionError?.constraints).toEqual({
      maxLength: 'description must be shorter than or equal to 500 characters',
    });
  });

  it('should not validate with non-string description', async () => {
    const dto = new CreateCategoryDto();
    dto.name = 'Valid Name';
    dto.description = 123 as unknown as string;

    const errors = await validate(dto);
    const descriptionError = errors.find(
      (error) => error.property === 'description',
    );

    expect(descriptionError).toBeDefined();
    expect(descriptionError?.constraints).toEqual({
      isString: 'description must be a string',
      maxLength: 'description must be shorter than or equal to 500 characters',
    });
  });

  it('should not validate with invalid color format', async () => {
    const dto = new CreateCategoryDto();
    dto.name = 'Valid Name';
    dto.color = 'red'; // Invalid hex format

    const errors = await validate(dto);
    const colorError = errors.find((error) => error.property === 'color');

    expect(colorError).toBeDefined();
    expect(colorError?.constraints).toEqual({
      matches: 'color must be a valid hex color (e.g., #FF5733)',
    });
  });

  it('should not validate with incomplete hex color', async () => {
    const dto = new CreateCategoryDto();
    dto.name = 'Valid Name';
    dto.color = '#FF57'; // Incomplete hex color

    const errors = await validate(dto);
    const colorError = errors.find((error) => error.property === 'color');

    expect(colorError).toBeDefined();
    expect(colorError?.constraints).toEqual({
      matches: 'color must be a valid hex color (e.g., #FF5733)',
    });
  });

  it('should not validate with non-string color', async () => {
    const dto = new CreateCategoryDto();
    dto.name = 'Valid Name';
    dto.color = 255 as unknown as string;

    const errors = await validate(dto);
    const colorError = errors.find((error) => error.property === 'color');

    expect(colorError).toBeDefined();
    expect(colorError?.constraints).toEqual({
      isString: 'color must be a string',
      matches: 'color must be a valid hex color (e.g., #FF5733)',
    });
  });

  it('should validate with valid hex colors', async () => {
    const validColors = ['#FF5733', '#00FF00', '#0000FF', '#FFFFFF', '#000000'];

    for (const color of validColors) {
      const dto = new CreateCategoryDto();
      dto.name = 'Valid Name';
      dto.color = color;

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    }
  });
});
