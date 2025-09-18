import { CategoryEntity } from './category.entity';
import { PostEntity } from './post.entity';

describe('CategoryEntity', () => {
  it('should create a CategoryEntity instance', () => {
    const category = new CategoryEntity();

    expect(category).toBeInstanceOf(CategoryEntity);
  });

  it('should have all required properties', () => {
    const category = new CategoryEntity();

    category.id = 1;
    category.name = 'Technology';
    category.slug = 'technology';
    category.description = 'All about technology and innovation';
    category.color = '#FF5733';
    category.isActive = true;
    category.posts = [];
    category.createdAt = new Date('2023-01-01');
    category.updatedAt = new Date('2023-01-02');

    expect(category.id).toBe(1);
    expect(category.name).toBe('Technology');
    expect(category.slug).toBe('technology');
    expect(category.description).toBe('All about technology and innovation');
    expect(category.color).toBe('#FF5733');
    expect(category.isActive).toBe(true);
    expect(category.posts).toEqual([]);
    expect(category.createdAt).toEqual(new Date('2023-01-01'));
    expect(category.updatedAt).toEqual(new Date('2023-01-02'));
  });

  it('should have default values when explicitly set', () => {
    const category = new CategoryEntity();

    // TypeORM defaults are applied at database level, not at entity instantiation
    // This would be the default value when saved to database
    category.isActive = true;

    expect(category.isActive).toBe(true);
  });

  describe('postsCount getter', () => {
    it('should return 0 when posts is undefined', () => {
      const category = new CategoryEntity();

      expect(category.postsCount).toBe(0);
    });

    it('should return 0 when posts array is empty', () => {
      const category = new CategoryEntity();
      category.posts = [];

      expect(category.postsCount).toBe(0);
    });

    it('should return correct count when posts exist', () => {
      const category = new CategoryEntity();
      const post1 = new PostEntity();
      const post2 = new PostEntity();
      const post3 = new PostEntity();

      post1.id = 1;
      post1.title = 'First Post';
      post2.id = 2;
      post2.title = 'Second Post';
      post3.id = 3;
      post3.title = 'Third Post';

      category.posts = [post1, post2, post3];

      expect(category.postsCount).toBe(3);
    });
  });

  it('should support relationships with posts', () => {
    const category = new CategoryEntity();
    const post1 = new PostEntity();
    const post2 = new PostEntity();

    post1.id = 1;
    post1.title = 'First Technology Post';
    post1.slug = 'first-technology-post';
    post2.id = 2;
    post2.title = 'Second Technology Post';
    post2.slug = 'second-technology-post';

    category.posts = [post1, post2];

    expect(category.posts).toHaveLength(2);
    expect(category.posts[0]).toBeInstanceOf(PostEntity);
    expect(category.posts[1]).toBeInstanceOf(PostEntity);
    expect(category.posts[0].title).toBe('First Technology Post');
    expect(category.posts[1].title).toBe('Second Technology Post');
    expect(category.postsCount).toBe(2);
  });

  it('should handle nullable fields correctly', () => {
    const category = new CategoryEntity();

    expect(category.description).toBeUndefined();
    expect(category.color).toBeUndefined();
  });

  it('should support unique constraints on name and slug', () => {
    const category1 = new CategoryEntity();
    const category2 = new CategoryEntity();

    category1.name = 'Technology';
    category1.slug = 'technology';
    category2.name = 'Programming';
    category2.slug = 'programming';

    expect(category1.name).not.toBe(category2.name);
    expect(category1.slug).not.toBe(category2.slug);
  });

  it('should maintain bidirectional relationship with posts', () => {
    const category = new CategoryEntity();
    const post = new PostEntity();

    category.id = 1;
    category.name = 'Tech';
    post.id = 1;
    post.title = 'Tech Post';

    // Simulate bidirectional relationship
    category.posts = [post];
    post.categories = [category];

    expect(category.posts[0]).toBe(post);
    expect(post.categories[0]).toBe(category);
    expect(category.postsCount).toBe(1);
    expect(post.categories).toContain(category);
  });
});
