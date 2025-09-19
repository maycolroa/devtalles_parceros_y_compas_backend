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
import { UserEntity } from '../user/entities/user.entity';
import { CreatePostDto, PostsPaginatioDto } from './dtos/posts';
import { CreateCategoryDto, CategoryPaginationDto } from './dtos/categories';
import { CreateLikeDto } from './dtos/create-like.dto';
import { PostStatus } from './enums';

// Mock data
const mockUser: UserEntity = {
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
};

describe('BlogPostsService', () => {
  let service: BlogPostsService;
  let postRepository: Repository<PostEntity>;
  let categoryRepository: Repository<CategoryEntity>;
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
    getRawAndEntities: jest.fn(),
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

  const mockUserRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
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
        {
          provide: getRepositoryToken(UserEntity),
          useValue: mockUserRepository,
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
      const paginationDto: PostsPaginatioDto = {
        page: 1,
        limit: 10,
        sortBy: 'publishedAt',
        sortOrder: 'DESC',
      };

      mockQueryBuilder.getCount.mockResolvedValue(1);
      mockQueryBuilder.getMany.mockResolvedValue([mockPost]);

      const result = await service.findAllPosts(paginationDto);

      expect(postRepository.createQueryBuilder).toHaveBeenCalledWith('post');
      expect(result.counter).toBe(1);
      expect(result.entities).toHaveLength(1);
      expect(result.entities[0]).toMatchObject({
        id: mockPost.id,
        title: mockPost.title,
        slug: mockPost.slug,
        excerpt: mockPost.excerpt,
        status: mockPost.status,
        isFeatured: mockPost.isFeatured,
        viewsCount: mockPost.viewsCount,
        publishedAt: mockPost.publishedAt,
        likesCount: 0,
        commentsCount: 0,
      });
    });

    it('should apply search filter when provided', async () => {
      const paginationDto: PostsPaginatioDto = {
        page: 1,
        limit: 10,
        search: 'test',
        sortBy: 'publishedAt',
        sortOrder: 'DESC',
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
        sortBy: 'publishedAt',
        sortOrder: 'DESC',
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
        relations: [
          'categories',
          'comments',
          'comments.user',
          'likes',
          'likes.user',
          'author',
        ],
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

      const result = await service.createPost(createPostDto, mockUser);

      expect(postRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'New Post',
          content: 'New content',
          excerpt: 'New excerpt',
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

      const result = await service.createPost(createPostDto, mockUser);

      expect(categoryRepository.find).toHaveBeenCalledWith({
        where: [{ id: 1, isActive: true }],
      });
      expect(postRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'New Post',
          content: 'New content',
          excerpt: 'New excerpt',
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

      await expect(service.createPost(createPostDto, mockUser)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.createPost(createPostDto, mockUser)).rejects.toThrow(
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
      mockQueryBuilder.getRawAndEntities.mockResolvedValue({
        entities: [mockCategory],
        raw: [{ postsCount: '5' }],
      });

      const result = await service.findAllCategories(paginationDto);

      expect(categoryRepository.createQueryBuilder).toHaveBeenCalledWith(
        'category',
      );
      expect(result.counter).toBe(1);
      expect(result.entities).toHaveLength(1);
      expect(result.entities[0].postsCount).toBe(5);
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
          slug: expect.any(String),
        }),
      );
      expect(categoryRepository.save).toHaveBeenCalled();
      expect(result).toBe(mockCategory);
    });
  });

  // ================================
  // LIKES TESTS
  // ================================

  describe('createLike', () => {
    const mockLike = {
      id: 1,
      user: null,
      ipAddress: '192.168.1.1',
      userAgent: 'Mozilla/5.0',
      isAnonymous: true,
      post: mockPost,
      createdAt: new Date(),
    };

    it('should create a like successfully for anonymous user', async () => {
      const createLikeDto: CreateLikeDto = {
        postId: 1,
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0',
        isAnonymous: true,
      };

      mockPostRepository.findOne.mockResolvedValue(mockPost);
      mockLikeRepository.findOne.mockResolvedValue(null); // No existing like
      mockLikeRepository.create.mockReturnValue(mockLike);
      mockLikeRepository.save.mockResolvedValue(mockLike);

      const result = await service.createLike(createLikeDto);

      expect(postRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, isActive: true },
        relations: [
          'categories',
          'comments',
          'comments.user',
          'likes',
          'likes.user',
          'author',
        ],
        order: {
          comments: { createdAt: 'DESC' },
        },
      });
      expect(likeRepository.findOne).toHaveBeenCalledWith({
        where: [{ ipAddress: '192.168.1.1', post: { id: 1 } }],
      });
      expect(likeRepository.create).toHaveBeenCalledWith({
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0',
        isAnonymous: true,
        post: mockPost,
      });
      expect(likeRepository.save).toHaveBeenCalledWith(mockLike);
      expect(result).toBe(mockLike);
    });

    it('should create a like successfully for registered user', async () => {
      const createLikeDto: CreateLikeDto = {
        postId: 1,
        userId: 'test-user-uuid-123',
        isAnonymous: false,
      };

      const mockUserLike = {
        ...mockLike,
        user: mockUser,
        ipAddress: null,
        isAnonymous: false,
      };

      mockPostRepository.findOne.mockResolvedValue(mockPost);
      mockUserRepository.findOne.mockResolvedValue(mockUser);
      mockLikeRepository.findOne.mockResolvedValue(null); // No existing like
      mockLikeRepository.create.mockReturnValue(mockUserLike);
      mockLikeRepository.save.mockResolvedValue(mockUserLike);

      const result = await service.createLike(createLikeDto);

      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'test-user-uuid-123' },
      });
      expect(likeRepository.findOne).toHaveBeenCalledWith({
        where: [{ user: { id: 'test-user-uuid-123' }, post: { id: 1 } }],
      });
      expect(likeRepository.create).toHaveBeenCalledWith({
        user: mockUser,
        isAnonymous: false,
        post: mockPost,
      });
      expect(result).toBe(mockUserLike);
    });

    it('should throw BadRequestException when like already exists for same IP', async () => {
      const createLikeDto: CreateLikeDto = {
        postId: 1,
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0',
        isAnonymous: true,
      };

      mockPostRepository.findOne.mockResolvedValue(mockPost);
      mockLikeRepository.findOne.mockResolvedValue(mockLike); // Existing like found

      await expect(service.createLike(createLikeDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.createLike(createLikeDto)).rejects.toThrow(
        'Like already exists for this post',
      );

      expect(likeRepository.findOne).toHaveBeenCalledWith({
        where: [{ ipAddress: '192.168.1.1', post: { id: 1 } }],
      });
      expect(likeRepository.create).not.toHaveBeenCalled();
      expect(likeRepository.save).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when like already exists for same user', async () => {
      const createLikeDto: CreateLikeDto = {
        postId: 1,
        userId: 'test-user-uuid-123',
        isAnonymous: false,
      };

      const existingUserLike = {
        ...mockLike,
        user: mockUser,
        isAnonymous: false,
      };

      mockPostRepository.findOne.mockResolvedValue(mockPost);
      mockUserRepository.findOne.mockResolvedValue(mockUser);
      mockLikeRepository.findOne.mockResolvedValue(existingUserLike); // Existing like found

      await expect(service.createLike(createLikeDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.createLike(createLikeDto)).rejects.toThrow(
        'Like already exists for this post',
      );

      expect(likeRepository.findOne).toHaveBeenCalledWith({
        where: [{ user: { id: 'test-user-uuid-123' }, post: { id: 1 } }],
      });
      expect(likeRepository.create).not.toHaveBeenCalled();
      expect(likeRepository.save).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when post does not exist', async () => {
      const createLikeDto = {
        postId: 999,
        ipAddress: '192.168.1.1',
        isAnonymous: true,
      };

      mockPostRepository.findOne.mockResolvedValue(null); // Post not found

      await expect(service.createLike(createLikeDto)).rejects.toThrow(
        NotFoundException,
      );

      expect(postRepository.findOne).toHaveBeenCalledWith({
        where: { id: 999, isActive: true },
        relations: [
          'categories',
          'comments',
          'comments.user',
          'likes',
          'likes.user',
          'author',
        ],
        order: {
          comments: { createdAt: 'DESC' },
        },
      });
      expect(likeRepository.findOne).not.toHaveBeenCalled();
      expect(likeRepository.create).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when user does not exist', async () => {
      const createLikeDto: CreateLikeDto = {
        postId: 1,
        userId: 'non-existent-user-id',
        isAnonymous: false,
      };

      mockPostRepository.findOne.mockResolvedValue(mockPost);
      mockUserRepository.findOne.mockResolvedValue(null); // User not found

      await expect(service.createLike(createLikeDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.createLike(createLikeDto)).rejects.toThrow(
        'User with id non-existent-user-id not found',
      );

      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'non-existent-user-id' },
      });
      expect(likeRepository.findOne).not.toHaveBeenCalled();
      expect(likeRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('removeLikeByUserOrIp', () => {
    const mockLike = {
      id: 1,
      user: null,
      ipAddress: '192.168.1.1',
      userAgent: 'Mozilla/5.0',
      isAnonymous: true,
      post: mockPost,
      createdAt: new Date(),
    };

    beforeEach(() => {
      // Reset all mocks before each test
      jest.clearAllMocks();
    });

    it('should remove like by user successfully', async () => {
      const userLike = { ...mockLike, user: mockUser, ipAddress: null };

      mockLikeRepository.findOne.mockResolvedValue(userLike);
      mockLikeRepository.delete.mockResolvedValue({ affected: 1 });

      await service.removeLikeByUserOrIp(1, 'test-user-uuid-123');

      expect(likeRepository.findOne).toHaveBeenCalledWith({
        where: { user: { id: 'test-user-uuid-123' }, post: { id: 1 } },
      });
      expect(likeRepository.delete).toHaveBeenCalledWith(userLike.id);
    });

    it('should remove like by IP address successfully', async () => {
      mockLikeRepository.findOne.mockResolvedValueOnce(mockLike);
      mockLikeRepository.delete.mockResolvedValue({ affected: 1 });

      await service.removeLikeByUserOrIp(1, undefined, '192.168.1.1');

      expect(mockLikeRepository.findOne).toHaveBeenCalledTimes(1);
      expect(mockLikeRepository.findOne).toHaveBeenCalledWith({
        where: { ipAddress: '192.168.1.1', post: { id: 1 } },
      });
      expect(mockLikeRepository.delete).toHaveBeenCalledWith(mockLike.id);
    });

    it('should throw BadRequestException when neither user nor IP provided', async () => {
      await expect(service.removeLikeByUserOrIp(1)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.removeLikeByUserOrIp(1)).rejects.toThrow(
        'Either userId or ipAddress must be provided',
      );

      expect(mockLikeRepository.findOne).not.toHaveBeenCalled();
      expect(mockLikeRepository.delete).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when like does not exist', async () => {
      mockLikeRepository.findOne.mockResolvedValueOnce(null);

      await expect(
        service.removeLikeByUserOrIp(1, 'test-user-uuid-123'),
      ).rejects.toThrow(NotFoundException);

      mockLikeRepository.findOne.mockResolvedValueOnce(null);

      await expect(
        service.removeLikeByUserOrIp(1, undefined, '192.168.1.1'),
      ).rejects.toThrow('Like not found');

      expect(mockLikeRepository.delete).not.toHaveBeenCalled();
    });
  });
});
