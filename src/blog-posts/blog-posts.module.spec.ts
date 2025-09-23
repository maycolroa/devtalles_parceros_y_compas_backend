import { BlogPostsModule } from './blog-posts.module';

// Mock de TypeORM
jest.mock('@nestjs/typeorm', () => ({
  TypeOrmModule: {
    forFeature: jest.fn(() => ({
      module: class MockTypeOrmModule {},
    })),
  },
  InjectRepository: jest.fn(() => jest.fn()),
}));

// Mock UsersService
jest.mock('../user/user.service', () => ({
  UsersService: jest.fn(() => ({
    findUserById: jest.fn(),
    findUserByEmail: jest.fn(),
  })),
}));

// Mock UserModule
jest.mock('../user/user.module', () => ({
  UserModule: class MockUserModule {},
}));

describe('blog-posts.module.spec', () => {
  it('should be defined', () => {
    expect(BlogPostsModule).toBeDefined();
  });
});
