/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';

import { BlogPostsController } from './blog-posts.controller';
import { BlogPostsService } from './blog-posts.service';
import { PostEntity, CategoryEntity } from './entities';
import { CreatePostDto, UpdatePostDto, PostsPaginatioDto } from './dtos/posts';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryPaginationDto,
} from './dtos/categories';
import { PostStatus } from './enums';
import { User } from '../user/entities/user.entity';

// Mock data
const mockUser: User = {
  id: 'test-user-uuid-123',
  email: 'test@example.com',
  fullName: 'Test User',
  isActive: true,
  roles: ['user'],
};

const mockPost: PostEntity = {
  id: 1,
  title: 'Test Post',
  slug: 'test-post',
  content: 'Test content',
  excerpt: 'Test excerpt',
  featuredImage: 'test-image.jpg',
  status: PostStatus.PUBLISHED,
  isFeatured: false,
  isActive: true,
  viewsCount: 0,
  author: mockUser,
  publishedAt: new Date(),
  createdAt: new Date(),
  updatedAt: new Date(),
  categories: [],
  comments: [],
  likes: [],
  likesCount: 0,
  commentsCount: 0,
  isPublished: true,
};

const mockCategory: CategoryEntity = {
  id: 1,
  name: 'Test Category',
  slug: 'test-category',
  description: 'Test description',
  color: '#ff0000',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  posts: [],
  postsCount: 0,
};

describe('BlogPostsController', () => {
  let controller: BlogPostsController;
  let service: BlogPostsService;

  const mockBlogPostsService = {
    // Categories methods
    findAllCategories: jest.fn(),
    findCategoryById: jest.fn(),
    findPostsByCategoryId: jest.fn(),
    createCategory: jest.fn(),
    updateCategoryById: jest.fn(),
    removeCategoryById: jest.fn(),

    // Posts methods
    findAllPosts: jest.fn(),
    findPostById: jest.fn(),
    createPost: jest.fn(),
    updatePostById: jest.fn(),
    updatePostStatus: jest.fn(),
    removePostById: jest.fn(),
    incrementPostViews: jest.fn(),

    // Comments methods
    findCommentsByPostId: jest.fn(),
    createComment: jest.fn(),
    updateCommentById: jest.fn(),
    removeCommentById: jest.fn(),

    // Likes methods
    createLike: jest.fn(),
    removeLike: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BlogPostsController],
      providers: [
        {
          provide: BlogPostsService,
          useValue: mockBlogPostsService,
        },
      ],
    }).compile();

    controller = module.get<BlogPostsController>(BlogPostsController);
    service = module.get<BlogPostsService>(BlogPostsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // ================================
  // CATEGORIES TESTS
  // ================================

  describe('findAllCategories', () => {
    it('should return paginated categories', async () => {
      const paginationDto: CategoryPaginationDto = { page: 1, limit: 10 };
      const mockResponse = {
        entities: [mockCategory],
        counter: 1,
      };

      mockBlogPostsService.findAllCategories.mockResolvedValue(mockResponse);

      const result = await controller.findAllCategories(paginationDto);

      expect(service.findAllCategories).toHaveBeenCalledWith(paginationDto);
      expect(result).toEqual({
        data: mockResponse.entities,
        meta: {
          pagination: {
            page: 1,
            lastPage: 1,
          },
        },
      });
    });
  });

  describe('findCategoryById', () => {
    it('should return a category by id', async () => {
      const categoryId = 1;
      mockBlogPostsService.findCategoryById.mockResolvedValue(mockCategory);

      const result = await controller.findCategoryById(categoryId);

      expect(service.findCategoryById).toHaveBeenCalledWith(categoryId);
      expect(result).toBe(mockCategory);
    });
  });

  describe('createCategory', () => {
    it('should create a new category', async () => {
      const createCategoryDto: CreateCategoryDto = {
        name: 'New Category',
        description: 'New description',
      };
      mockBlogPostsService.createCategory.mockResolvedValue(mockCategory);

      const result = await controller.createCategory(createCategoryDto);

      expect(service.createCategory).toHaveBeenCalledWith(createCategoryDto);
      expect(result).toBe(mockCategory);
    });
  });

  describe('updateCategory', () => {
    it('should update a category', async () => {
      const categoryId = 1;
      const updateCategoryDto: UpdateCategoryDto = {
        name: 'Updated Category',
      };
      const updatedCategory = { ...mockCategory, name: 'Updated Category' };
      mockBlogPostsService.updateCategoryById.mockResolvedValue(
        updatedCategory,
      );

      const result = await controller.updateCategory(
        categoryId,
        updateCategoryDto,
      );

      expect(service.updateCategoryById).toHaveBeenCalledWith(
        categoryId,
        updateCategoryDto,
      );
      expect(result).toBe(updatedCategory);
    });
  });

  describe('removeCategory', () => {
    it('should remove a category', async () => {
      const categoryId = 1;
      mockBlogPostsService.removeCategoryById.mockResolvedValue(undefined);

      await controller.removeCategory(categoryId);

      expect(service.removeCategoryById).toHaveBeenCalledWith(categoryId);
    });
  });

  // ================================
  // POSTS TESTS
  // ================================

  describe('findAllPosts', () => {
    it('should return paginated posts', async () => {
      const paginationDto: PostsPaginatioDto = { page: 1, limit: 10 };
      const mockResponse = {
        entities: [mockPost],
        counter: 1,
      };

      mockBlogPostsService.findAllPosts.mockResolvedValue(mockResponse);

      const result = await controller.findAllPosts(paginationDto);

      expect(service.findAllPosts).toHaveBeenCalledWith(paginationDto);
      expect(result).toEqual({
        data: mockResponse.entities,
        meta: {
          pagination: {
            page: 1,
            lastPage: 1,
          },
        },
      });
    });
  });

  describe('findPostById', () => {
    it('should return a post by id', async () => {
      const postId = 1;
      mockBlogPostsService.findPostById.mockResolvedValue(mockPost);

      const result = await controller.findPostById(postId);

      expect(service.findPostById).toHaveBeenCalledWith(postId);
      expect(result).toBe(mockPost);
    });
  });

  describe('createPost', () => {
    it('should create a new post', async () => {
      const createPostDto: CreatePostDto = {
        title: 'New Post',
        content: 'New content',
        excerpt: 'New excerpt',
        categoryIds: [1],
      };
      mockBlogPostsService.createPost.mockResolvedValue(mockPost);

      const result = await controller.createPost(createPostDto, mockUser);

      expect(service.createPost).toHaveBeenCalledWith(createPostDto, mockUser);
      expect(result).toBe(mockPost);
    });
  });

  describe('updatePost', () => {
    it('should update a post', async () => {
      const postId = 1;
      const updatePostDto: UpdatePostDto = {
        title: 'Updated Post',
      };
      const updatedPost = { ...mockPost, title: 'Updated Post' };
      mockBlogPostsService.updatePostById.mockResolvedValue(updatedPost);

      const result = await controller.updatePost(postId, updatePostDto);

      expect(service.updatePostById).toHaveBeenCalledWith(
        postId,
        updatePostDto,
      );
      expect(result).toBe(updatedPost);
    });
  });
});
