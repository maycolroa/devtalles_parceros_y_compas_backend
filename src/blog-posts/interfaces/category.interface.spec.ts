import { ICategory } from './category.interface';

describe('category.interface.spec', () => {
  it('should create a category instance', () => {
    const category = new ICategory();

    expect(category).toBeInstanceOf(ICategory);
  });

  it('should have these properties', () => {
    const category = new ICategory();

    category.id = 1;
    category.name = 'Technology';
    category.slug = 'technology';
    category.color = '#FF5733';
    category.postsCount = 25;

    expect(JSON.stringify(category)).toEqual(
      '{"id":1,"name":"Technology","slug":"technology","color":"#FF5733","postsCount":25}',
    );
  });
});
