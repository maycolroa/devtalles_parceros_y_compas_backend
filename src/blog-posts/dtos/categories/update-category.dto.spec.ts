import { validate } from 'class-validator';

import { UpdateCategoryDto } from './update-category.dto';

describe('update-category.dto.spec', () => {
  it('should validate with valid data', async () => {
    const dto = new UpdateCategoryDto();
    dto.name = 'Updated Technology';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with all fields', async () => {
    const dto = new UpdateCategoryDto();
    dto.name = 'Updated Web Development';
    dto.description = 'Updated description about web development';
    dto.color = '#00FF00';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with empty object (all fields optional)', async () => {
    const dto = new UpdateCategoryDto();

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should not validate with short name', async () => {
    const dto = new UpdateCategoryDto();
    dto.name = 'A'; // Less than 2 characters

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'name');
    const constraints = nameError?.constraints;

    expect(nameError).toBeDefined();
    expect(constraints).toEqual({
      minLength: 'name must be longer than or equal to 2 characters',
    });
  });

  it('should not validate with long name', async () => {
    const dto = new UpdateCategoryDto();
    dto.name = 'A'.repeat(101); // More than 100 characters

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'name');
    const constraints = nameError?.constraints;

    expect(nameError).toBeDefined();
    expect(constraints).toEqual({
      maxLength: 'name must be shorter than or equal to 100 characters',
    });
  });

  it('should not validate with long description', async () => {
    const dto = new UpdateCategoryDto();
    dto.description = 'A'.repeat(501); // More than 500 characters

    const errors = await validate(dto);
    const descriptionError = errors.find(
      (error) => error.property === 'description',
    );
    const constraints = descriptionError?.constraints;

    expect(descriptionError).toBeDefined();
    expect(constraints).toEqual({
      maxLength: 'description must be shorter than or equal to 500 characters',
    });
  });

  it('should not validate with invalid color format', async () => {
    const dto = new UpdateCategoryDto();
    dto.color = 'red';

    const errors = await validate(dto);
    const colorError = errors.find((error) => error.property === 'color');
    const constraints = colorError?.constraints;

    expect(colorError).toBeDefined();
    expect(constraints?.matches).toBe(
      'color must be a valid hex color (e.g., #FF5733)',
    );
  });
});
