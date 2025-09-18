/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';

import { BlogPostsService } from './blog-posts.service';
import {
  PostEntity,
  CategoryEntity,
  CommentEntity,
  LikeEntity,
} from './entities';
import { CreatePostDto, PostsPaginatioDto } from './dtos/posts';
import { CreateCategoryDto, CategoryPaginationDto } from './dtos/categories';
import { PostStatus } from './enums';

// Mock data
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
  authorId: 1,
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

describe('BlogPostsService', () => {
  let service: BlogPostsService;
  let postRepository: Repository<PostEntity>;
  let categoryRepository: Repository<CategoryEntity>;
  let commentRepository: Repository<CommentEntity>;
  let likeRepository: Repository<LikeEntity>;

  const mockQueryBuilder = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    leftJoin: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    addGroupBy: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
    getMany: jest.fn(),
    getCount: jest.fn(),
    getOne: jest.fn(),
  };

  const mockPostRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
    increment: jest.fn(),
  };

  const mockCategoryRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
  };

  const mockCommentRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
  };

  const mockLikeRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BlogPostsService,
        {
          provide: getRepositoryToken(PostEntity),
          useValue: mockPostRepository,
        },
        {
          provide: getRepositoryToken(CategoryEntity),
          useValue: mockCategoryRepository,
        },
        {
          provide: getRepositoryToken(CommentEntity),
          useValue: mockCommentRepository,
        },
        {
          provide: getRepositoryToken(LikeEntity),
          useValue: mockLikeRepository,
        },
      ],
    }).compile();

    service = module.get<BlogPostsService>(BlogPostsService);
    postRepository = module.get<Repository<PostEntity>>(
      getRepositoryToken(PostEntity),
    );
    categoryRepository = module.get<Repository<CategoryEntity>>(
      getRepositoryToken(CategoryEntity),
    );
    commentRepository = module.get<Repository<CommentEntity>>(
      getRepositoryToken(CommentEntity),
    );
    likeRepository = module.get<Repository<LikeEntity>>(
      getRepositoryToken(LikeEntity),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ================================
  // POSTS TESTS
  // ================================

  describe('findAllPosts', () => {
    it('should return paginated posts', async () => {
      const paginationDto: PostsPaginatioDto = { page: 1, limit: 10 };

      mockQueryBuilder.getCount.mockResolvedValue(1);
      mockQueryBuilder.getMany.mockResolvedValue([mockPost]);

      const result = await service.findAllPosts(paginationDto);

      expect(postRepository.createQueryBuilder).toHaveBeenCalledWith('post');
      expect(result).toEqual({
        entities: [mockPost],
        counter: 1,
      });
    });

    it('should apply search filter when provided', async () => {
      const paginationDto: PostsPaginatioDto = {
        page: 1,
        limit: 10,
        search: 'test',
      };

      mockQueryBuilder.getCount.mockResolvedValue(1);
      mockQueryBuilder.getMany.mockResolvedValue([mockPost]);

      await service.findAllPosts(paginationDto);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        '(post.title ILIKE :search OR post.excerpt ILIKE :search)',
        { search: '%test%' },
      );
    });

    it('should apply category filter when provided', async () => {
      const paginationDto: PostsPaginatioDto = {
        page: 1,
        limit: 10,
        categoryId: 1,
      };

      mockQueryBuilder.getCount.mockResolvedValue(1);
      mockQueryBuilder.getMany.mockResolvedValue([mockPost]);

      await service.findAllPosts(paginationDto);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'category.id = :categoryId',
        { categoryId: 1 },
      );
    });
  });

  describe('findPostById', () => {
    it('should return a post by id', async () => {
      mockPostRepository.findOne.mockResolvedValue(mockPost);

      const result = await service.findPostById(1);

      expect(postRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, isActive: true },
        relations: ['categories', 'comments', 'likes'],
        order: {
          comments: { createdAt: 'DESC' },
        },
      });
      expect(result).toBe(mockPost);
    });

    it('should throw NotFoundException when post not found', async () => {
      mockPostRepository.findOne.mockResolvedValue(null);

      await expect(service.findPostById(999)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findPostById(999)).rejects.toThrow(
        'Post with ID 999 not found',
      );
    });

    it('should filter inactive comments', async () => {
      const postWithComments = {
        ...mockPost,
        comments: [
          { id: 1, content: 'Active comment', isActive: true },
          { id: 2, content: 'Inactive comment', isActive: false },
        ],
      };
      mockPostRepository.findOne.mockResolvedValue(postWithComments);

      const result = await service.findPostById(1);

      expect(result.comments).toHaveLength(1);
      expect(result.comments[0].isActive).toBe(true);
    });
  });

  describe('createPost', () => {
    it('should create a new post without categories', async () => {
      const createPostDto: CreatePostDto = {
        title: 'New Post',
        content: 'New content',
        excerpt: 'New excerpt',
      };

      mockPostRepository.findOne
        .mockResolvedValueOnce(null) // For slug check
        .mockResolvedValueOnce(mockPost); // For final findPostById call
      mockPostRepository.create.mockReturnValue(mockPost);
      mockPostRepository.save.mockResolvedValue(mockPost);

      const result = await service.createPost(createPostDto);

      expect(postRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'New Post',
          content: 'New content',
          excerpt: 'New excerpt',
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          slug: expect.any(String),
          categories: [],
        }),
      );
      expect(postRepository.save).toHaveBeenCalled();
      expect(result).toBe(mockPost);
    });

    it('should create a post with valid categories', async () => {
      const createPostDto: CreatePostDto = {
        title: 'New Post',
        content: 'New content',
        excerpt: 'New excerpt',
        categoryIds: [1],
      };

      mockPostRepository.findOne
        .mockResolvedValueOnce(null) // For slug check
        .mockResolvedValueOnce(mockPost); // For final findPostById call
      mockCategoryRepository.find.mockResolvedValue([mockCategory]);
      mockPostRepository.create.mockReturnValue(mockPost);
      mockPostRepository.save.mockResolvedValue(mockPost);

      const result = await service.createPost(createPostDto);

      expect(categoryRepository.find).toHaveBeenCalledWith({
        where: [{ id: 1, isActive: true }],
      });
      expect(postRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'New Post',
          content: 'New content',
          excerpt: 'New excerpt',
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          slug: expect.any(String),
          categories: [mockCategory],
        }),
      );
      expect(result).toBe(mockPost);
    });

    it('should throw BadRequestException for invalid categories', async () => {
      const createPostDto: CreatePostDto = {
        title: 'New Post',
        content: 'New content',
        excerpt: 'New excerpt',
        categoryIds: [1, 2],
      };

      mockPostRepository.findOne.mockResolvedValue(null);
      mockCategoryRepository.find.mockResolvedValue([mockCategory]); // Only one category found

      await expect(service.createPost(createPostDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.createPost(createPostDto)).rejects.toThrow(
        'One or more categories not found or inactive',
      );
    });
  });

  describe('updatePostById', () => {
    it('should update a post successfully', async () => {
      const updatePostDto = { title: 'Updated Title' };
      const existingPost = { ...mockPost };
      const updatedPost = { ...mockPost, title: 'Updated Title' };

      mockPostRepository.findOne
        .mockResolvedValueOnce(existingPost) // For initial findPostById call
        .mockResolvedValueOnce(updatedPost); // For final findPostById call
      mockPostRepository.save.mockResolvedValue(updatedPost);

      const result = await service.updatePostById(1, updatePostDto);

      expect(result).toStrictEqual(updatedPost);
    });

    it('should throw BadRequestException for duplicate slug', async () => {
      const updatePostDto = { slug: 'existing-slug' };
      const existingPost = { ...mockPost, slug: 'original-slug' };
      const duplicatePost = { ...mockPost, slug: 'existing-slug', id: 2 };

      // Mock findPostById call
      mockPostRepository.findOne.mockResolvedValueOnce(existingPost);

      // Mock QueryBuilder for slug duplication check
      mockQueryBuilder.getOne.mockResolvedValue(duplicatePost);

      await expect(service.updatePostById(1, updatePostDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('removePostById', () => {
    it('should soft delete a post', async () => {
      const existingPost = { ...mockPost };
      mockPostRepository.findOne.mockResolvedValue(existingPost);
      mockPostRepository.save.mockResolvedValue({
        ...existingPost,
        isActive: false,
      });

      await service.removePostById(1);

      expect(postRepository.save).toHaveBeenCalledWith({
        ...existingPost,
        isActive: false,
      });
    });
  });

  // ================================
  // CATEGORIES TESTS
  // ================================

  describe('findAllCategories', () => {
    it('should return paginated categories', async () => {
      const paginationDto: CategoryPaginationDto = { page: 1, limit: 10 };

      mockQueryBuilder.getCount.mockResolvedValue(1);
      mockQueryBuilder.getMany.mockResolvedValue([mockCategory]);

      const result = await service.findAllCategories(paginationDto);

      expect(categoryRepository.createQueryBuilder).toHaveBeenCalledWith(
        'category',
      );
      expect(result).toEqual({
        entities: [mockCategory],
        counter: 1,
      });
    });
  });

  describe('findCategoryById', () => {
    it('should return a category by id', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);

      const result = await service.findCategoryById(1);

      expect(categoryRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, isActive: true },
      });
      expect(result).toBe(mockCategory);
    });

    it('should throw NotFoundException when category not found', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(null);

      await expect(service.findCategoryById(999)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findCategoryById(999)).rejects.toThrow(
        'Category with ID 999 not found',
      );
    });
  });

  describe('createCategory', () => {
    it('should create a new category', async () => {
      const createCategoryDto: CreateCategoryDto = {
        name: 'New Category',
        description: 'New description',
      };

      mockCategoryRepository.findOne.mockResolvedValue(null); // No existing slug
      mockCategoryRepository.create.mockReturnValue(mockCategory);
      mockCategoryRepository.save.mockResolvedValue(mockCategory);

      const result = await service.createCategory(createCategoryDto);

      expect(categoryRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          ...createCategoryDto,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          slug: expect.any(String),
        }),
      );
      expect(categoryRepository.save).toHaveBeenCalled();
      expect(result).toBe(mockCategory);
    });
  });
});
