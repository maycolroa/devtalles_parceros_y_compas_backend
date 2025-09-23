import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { BlogPostsService } from './blog-posts.service';
import {
  PostEntity,
  CategoryEntity,
  CommentEntity,
  LikeEntity,
} from './entities';
import { PostStatus } from './enums';
import { UsersService } from '../user/user.service';
import { UserEntity } from '../user/entities/user.entity';
import { CreateCommentDto } from './dtos/comments';

describe('BlogPostsService', () => {
  let service: BlogPostsService;
  let postRepository: Repository<PostEntity>;
  let categoryRepository: Repository<CategoryEntity>;
  let commentRepository: Repository<CommentEntity>;
  let likeRepository: Repository<LikeEntity>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BlogPostsService,
        {
          provide: getRepositoryToken(PostEntity),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            createQueryBuilder: jest.fn(() => ({
              leftJoinAndSelect: jest.fn().mockReturnThis(),
              leftJoin: jest.fn().mockReturnThis(),
              addSelect: jest.fn().mockReturnThis(),
              where: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              orderBy: jest.fn().mockReturnThis(),
              skip: jest.fn().mockReturnThis(),
              take: jest.fn().mockReturnThis(),
              update: jest.fn().mockReturnThis(),
              set: jest.fn().mockReturnThis(),
              execute: jest.fn().mockResolvedValue(undefined),
              relation: jest.fn().mockReturnThis(),
              of: jest.fn().mockReturnThis(),
              add: jest.fn().mockResolvedValue(undefined),
              getMany: jest.fn(),
              getOne: jest.fn(),
              getManyAndCount: jest.fn(),
            })),
            increment: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(CategoryEntity),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            createQueryBuilder: jest.fn(() => ({
              leftJoinAndSelect: jest.fn().mockReturnThis(),
              addSelect: jest.fn().mockReturnThis(),
              where: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              orderBy: jest.fn().mockReturnThis(),
              skip: jest.fn().mockReturnThis(),
              take: jest.fn().mockReturnThis(),
              getMany: jest.fn(),
              getOne: jest.fn(),
              getManyAndCount: jest.fn(),
            })),
          },
        },
        {
          provide: getRepositoryToken(CommentEntity),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            createQueryBuilder: jest.fn(() => ({
              leftJoinAndSelect: jest.fn().mockReturnThis(),
              where: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              orderBy: jest.fn().mockReturnThis(),
              skip: jest.fn().mockReturnThis(),
              take: jest.fn().mockReturnThis(),
              update: jest.fn().mockReturnThis(),
              set: jest.fn().mockReturnThis(),
              execute: jest.fn().mockResolvedValue(undefined),
              getCount: jest.fn(),
              getMany: jest.fn(),
              getOne: jest.fn(),
              getManyAndCount: jest.fn(),
            })),
          },
        },
        {
          provide: getRepositoryToken(LikeEntity),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            count: jest.fn(),
          },
        },
        {
          provide: UsersService,
          useValue: {
            findUserById: jest.fn(),
            findUserByEmail: jest.fn(),
          },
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

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findPostById', () => {
    it('should return a post if exists', async () => {
      const postId = 1;
      const mockPost = {
        id: postId,
        title: 'Test Post',
        slug: 'test-post',
        content: 'Test content',
        status: PostStatus.PUBLISHED,
        isActive: true,
      };

      jest
        .spyOn(postRepository, 'findOne')
        .mockResolvedValue(mockPost as PostEntity);
      jest.spyOn(postRepository, 'increment');

      const result = await service.findPostById(postId);

      expect(result).toEqual(mockPost);
      expect(postRepository.findOne).toHaveBeenCalledWith({
        where: { id: postId, isActive: true },
        relations: [
          'categories',
          'comments',
          'comments.user',
          'likes',
          'likes.user',
          'author',
        ],
        order: {
          comments: {
            createdAt: 'DESC',
          },
        },
      });
    });

    it("should return 404 error if post doesn't exist", async () => {
      const postId = -1;

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findPostById(postId)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findPostById(postId)).rejects.toThrow(
        `Post with ID ${postId} not found`,
      );
    });
  });

  describe('createPost', () => {
    it('should create a post', async () => {
      const createPostDto = {
        title: 'New Post',
        content: 'Content',
        excerpt: 'Excerpt',
        categoryIds: [1],
      };
      const mockUser = { id: 1 } as any;
      const mockCategories = [{ id: 1, name: 'Tech' }];
      const mockPost = {
        id: 1,
        title: createPostDto.title,
        slug: 'new-post',
        content: createPostDto.content,
        excerpt: createPostDto.excerpt,
        status: PostStatus.DRAFT,
        isActive: true,
      };

      jest.spyOn(categoryRepository, 'find').mockResolvedValue(mockCategories);
      jest.spyOn(postRepository, 'create').mockReturnValue(mockPost as any);
      jest.spyOn(postRepository, 'save').mockResolvedValue(mockPost as any);
      jest.spyOn(postRepository, 'createQueryBuilder').mockReturnValue({
        relation: jest.fn().mockReturnThis(),
        of: jest.fn().mockReturnThis(),
        add: jest.fn().mockResolvedValue(undefined),
      } as any);
      // Mock findPostById que se llama al final del createPost
      jest
        .spyOn(service, 'findPostById')
        .mockResolvedValue(mockPost as PostEntity);

      const result = await service.createPost(createPostDto, mockUser);

      expect(result).toEqual(mockPost);
      expect(postRepository.create).toHaveBeenCalled();
      expect(postRepository.save).toHaveBeenCalledWith(mockPost);
    });

    it('should return BadRequestException if category not found', async () => {
      const createPostDto = {
        title: 'New Post',
        content: 'Content',
        excerpt: 'Excerpt',
        categoryIds: [999],
      };
      const mockUser = { id: 1 } as any;

      jest.spyOn(categoryRepository, 'find').mockResolvedValue([]);

      await expect(service.createPost(createPostDto, mockUser)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('updatePostById', () => {
    it('should return a updated post', async () => {
      const postId = 1;
      const updateDto = { title: 'Updated Title' };
      const mockUser = { id: 1 } as any;
      const mockPost = {
        id: postId,
        title: 'Original Title',
        slug: 'original-title',
        content: 'Content',
        status: PostStatus.DRAFT,
        isActive: true,
        author: { id: 1 },
      };

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(mockPost as any);
      jest.spyOn(postRepository, 'save').mockResolvedValue({
        ...mockPost,
        title: updateDto.title,
        slug: 'updated-title',
      } as any);
      jest.spyOn(postRepository, 'createQueryBuilder').mockReturnValue({
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue(undefined),
      } as any);
      // Mock findPostById que se llama al final del updatePostById
      jest.spyOn(service, 'findPostById').mockResolvedValue({
        ...mockPost,
        title: updateDto.title,
        slug: 'updated-title',
      } as PostEntity);

      const result = await service.updatePostById(postId, updateDto);

      expect(result.title).toBe(updateDto.title);
      expect(postRepository.createQueryBuilder).toHaveBeenCalled();
    });

    it('should return an error with the incorrect id: update', async () => {
      const postId = -1;
      const updateDto = { title: 'Updated Title' };
      const mockUser = { id: 1 } as any;

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(null);

      await expect(service.updatePostById(postId, updateDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.updatePostById(postId, updateDto)).rejects.toThrow(
        `Post with ID ${postId} not found`,
      );
    });
  });

  describe('removePostById', () => {
    it('should return a successful msg on delete with correct id', async () => {
      const postId = 1;
      const mockPost = {
        id: postId,
        title: 'Test Post',
        isActive: true,
      };

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(mockPost as any);
      jest.spyOn(postRepository, 'save').mockResolvedValue({
        ...mockPost,
        isActive: false,
      } as any);

      await service.removePostById(postId);

      expect(postRepository.save).toHaveBeenCalledWith({
        ...mockPost,
        isActive: false,
      });
    });

    it('should return an error with the incorrect id: remove', async () => {
      const postId = -1;

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(null);

      await expect(service.removePostById(postId)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.removePostById(postId)).rejects.toThrow(
        `Post with ID ${postId} not found`,
      );
    });
  });

  describe('findAllCategories', () => {
    it('should find all categories', async () => {
      const queryBuilder = {
        addSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(0),
        getRawAndEntities: jest
          .fn()
          .mockResolvedValue({ entities: [], raw: [] }),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      jest
        .spyOn(categoryRepository, 'createQueryBuilder')
        .mockReturnValue(queryBuilder as any);

      const result = await service.findAllCategories({ limit: 10, page: 1 });

      expect(result).toEqual({ entities: [], counter: 0 });
      expect(categoryRepository.createQueryBuilder).toHaveBeenCalled();
    });
  });

  describe('createCategory', () => {
    it('should create a category', async () => {
      const createCategoryDto = {
        name: 'Technology',
        description: 'Tech articles',
      };
      const mockCategory = {
        id: 1,
        name: createCategoryDto.name,
        slug: 'technology',
        description: createCategoryDto.description,
        isActive: true,
      };

      jest
        .spyOn(categoryRepository, 'create')
        .mockReturnValue(mockCategory as any);
      jest
        .spyOn(categoryRepository, 'save')
        .mockResolvedValue(mockCategory as any);

      const result = await service.createCategory(createCategoryDto);

      expect(result).toEqual(mockCategory);
      expect(categoryRepository.create).toHaveBeenCalled();
      expect(categoryRepository.save).toHaveBeenCalledWith(mockCategory);
    });
  });

  describe('findCategoryById', () => {
    it('should return a category if exists', async () => {
      const categoryId = 1;
      const mockCategory = {
        id: categoryId,
        name: 'Technology',
        slug: 'technology',
        isActive: true,
      };

      jest
        .spyOn(categoryRepository, 'findOne')
        .mockResolvedValue(mockCategory as any);

      const result = await service.findCategoryById(categoryId);

      expect(result).toEqual(mockCategory);
      expect(categoryRepository.findOne).toHaveBeenCalledWith({
        where: { id: categoryId, isActive: true },
      });
    });

    it("should return 404 error if category doesn't exist", async () => {
      const categoryId = -1;

      jest.spyOn(categoryRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findCategoryById(categoryId)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findCategoryById(categoryId)).rejects.toThrow(
        `Category with ID ${categoryId} not found`,
      );
    });
  });

  describe('createComment', () => {
    it('should create a comment', async () => {
      const user = {
        id: '1',
        email: 'test@example.com',
        fullName: 'Test User',
        isActive: true,
        roles: [],
      } as UserEntity;
      const postId = 1;
      const createCommentDto: CreateCommentDto = {
        content: 'Great post!',
        user: 'Test User',
      };
      const mockPost = { id: postId, isActive: true };
      const mockComment = {
        id: 1,
        content: createCommentDto.content,
        post: mockPost,
        user,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const expectedResult = {
        id: 1,
        content: 'Great post!',
        user: {
          id: '1',
          email: 'test@example.com',
          fullName: 'Test User',
        },
        createdAt: mockComment.createdAt,
        updatedAt: mockComment.updatedAt,
      };

      jest
        .spyOn(postRepository, 'findOne')
        .mockResolvedValue(mockPost as PostEntity);
      jest
        .spyOn(commentRepository, 'create')
        .mockReturnValue(mockComment as CommentEntity);
      jest
        .spyOn(commentRepository, 'save')
        .mockResolvedValue(mockComment as CommentEntity);

      const result = await service.createComment(
        user,
        postId,
        createCommentDto,
      );

      expect(result).toEqual(expectedResult);
      expect(commentRepository.create).toHaveBeenCalled();
      expect(commentRepository.save).toHaveBeenCalledWith(mockComment);
    });

    it('should return BadRequestException if post not found', async () => {
      const user = {
        id: '1',
        email: 'test@example.com',
        fullName: 'Test User',
        isActive: true,
        roles: [],
      } as UserEntity;
      const postId = -1;
      const createCommentDto: CreateCommentDto = {
        content: 'Great post!',
        user: 'Test User',
      };

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(null);

      await expect(
        service.createComment(user, postId, createCommentDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAllPosts', () => {
    it('should return paginated posts with default parameters', async () => {
      const pagination = { page: 1, limit: 10 };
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
        getCount: jest.fn().mockResolvedValue(2),
        getMany: jest.fn().mockResolvedValue([
          {
            id: 1,
            title: 'Post 1',
            slug: 'post-1',
            excerpt: 'Excerpt 1',
            featuredImage: 'image.jpg',
            status: PostStatus.PUBLISHED,
            isFeatured: false,
            viewsCount: 0,
            publishedAt: new Date(),
            categories: [],
            author: { id: 1, email: 'test@test.com', fullName: 'Test User' },
            likesCount: 0,
            commentsCount: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ]),
      };

      jest
        .spyOn(postRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);

      const result = await service.findAllPosts(pagination);

      expect(result).toBeDefined();
      expect(result.entities).toHaveLength(1);
      expect(result.counter).toBe(2);
    });

    it('should apply search filter', async () => {
      const pagination = { page: 1, limit: 10, search: 'test' };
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
        getCount: jest.fn().mockResolvedValue(1),
        getMany: jest.fn().mockResolvedValue([]),
      };

      jest
        .spyOn(postRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);

      await service.findAllPosts(pagination);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        '(post.title ILIKE :search OR post.excerpt ILIKE :search)',
        { search: '%test%' },
      );
    });

    it('should apply category filter', async () => {
      const pagination = { page: 1, limit: 10, categoryId: 1 };
      const mockCategory = { id: 1, name: 'Test Category', isActive: true };

      jest
        .spyOn(categoryRepository, 'findOne')
        .mockResolvedValue(mockCategory as any);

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
        getCount: jest.fn().mockResolvedValue(1),
        getMany: jest.fn().mockResolvedValue([]),
      };

      jest
        .spyOn(postRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);

      await service.findAllPosts(pagination);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'category.id = :categoryId',
        { categoryId: 1 },
      );
    });
  });

  describe('validateExistencePost', () => {
    it('should not throw if post exists', async () => {
      const postId = 1;
      const mockPost = { id: postId, isActive: true };

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(mockPost as any);

      await expect(
        service.validateExistencePost(postId),
      ).resolves.not.toThrow();
    });

    it('should throw NotFoundException if post does not exist', async () => {
      const postId = 1;

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(null);

      await expect(service.validateExistencePost(postId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findPostByIdSummary', () => {
    it('should return post summary with counts', async () => {
      const postId = 1;
      const mockPost = {
        id: postId,
        title: 'Test Post',
        slug: 'test-post',
        content: 'Test content',
        excerpt: 'Test excerpt',
        featuredImage: 'image.jpg',
        status: PostStatus.PUBLISHED,
        isFeatured: false,
        isActive: true,
        viewsCount: 0,
        publishedAt: new Date(),
        categories: [],
        author: { id: 1, email: 'test@test.com', fullName: 'Test User' },
        likes: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }],
        comments: [
          { id: 1, isActive: true },
          { id: 2, isActive: true },
          { id: 3, isActive: true },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(service, 'findPostById').mockResolvedValue(mockPost as any);

      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(3),
      };

      jest
        .spyOn(commentRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);

      const result = await service.findPostByIdSummary(postId);

      expect(result).toBeDefined();
      expect(result.likesCount).toBe(5);
      expect(result.commentsCount).toBe(3);
    });
  });

  describe('findCommentsByPostId', () => {
    it('should return paginated comments', async () => {
      const postId = 1;
      const pagination = { page: 1, limit: 10 };
      const mockPost = { id: postId, isActive: true };

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(mockPost as any);

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(0),
        getMany: jest.fn().mockResolvedValue([]),
      };

      jest
        .spyOn(commentRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);

      const result = await service.findCommentsByPostId(postId, pagination);

      expect(result).toBeDefined();
      expect(result.entities).toEqual([]);
      expect(result.counter).toBe(0);
    });
  });

  describe('countLikesByPostId', () => {
    it('should return the count of likes for a post', async () => {
      const postId = 1;
      const expectedCount = 5;
      const mockPost = { id: postId, isActive: true };

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(mockPost as any);
      jest.spyOn(likeRepository, 'count').mockResolvedValue(expectedCount);

      const result = await service.countLikesByPostId(postId);

      expect(result).toBe(expectedCount);
    });
  });

  describe('updatePostStatus', () => {
    it('should update post status to PUBLISHED and set publishedAt', async () => {
      const postId = 1;
      const newStatus = PostStatus.PUBLISHED;
      const mockPost = { id: postId, status: PostStatus.DRAFT, isActive: true };

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(mockPost as any);

      const mockQueryBuilder = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue({ affected: 1 }),
      };

      jest
        .spyOn(postRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);

      await service.updatePostStatus(postId, newStatus);

      expect(mockQueryBuilder.set).toHaveBeenCalledWith({
        status: newStatus,
        publishedAt: expect.any(Date),
      });
    });

    it('should update post status to DRAFT and clear publishedAt', async () => {
      const postId = 1;
      const newStatus = PostStatus.DRAFT;
      const mockPost = {
        id: postId,
        status: PostStatus.PUBLISHED,
        isActive: true,
      };

      jest.spyOn(postRepository, 'findOne').mockResolvedValue(mockPost as any);

      const mockQueryBuilder = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue({ affected: 1 }),
      };

      jest
        .spyOn(postRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);

      await service.updatePostStatus(postId, newStatus);

      expect(mockQueryBuilder.set).toHaveBeenCalledWith({
        status: newStatus,
        publishedAt: null,
      });
    });
  });

  describe('findPostsByCategoryId', () => {
    it('should return posts for a specific category', async () => {
      const categoryId = 1;
      const pagination = { page: 1, limit: 10 };
      const mockCategory = { id: categoryId, isActive: true };

      jest
        .spyOn(categoryRepository, 'findOne')
        .mockResolvedValue(mockCategory as any);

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
        getCount: jest.fn().mockResolvedValue(1),
        getMany: jest.fn().mockResolvedValue([]),
      };

      jest
        .spyOn(postRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);

      const result = await service.findPostsByCategoryId(
        categoryId,
        pagination,
      );

      expect(result).toBeDefined();
      expect(result.entities).toEqual([]);
    });
  });

  describe('updateCategoryById', () => {
    it('should update category successfully', async () => {
      const categoryId = 1;
      const updateDto = {
        name: 'Updated Category',
        description: 'Updated description',
      };
      const mockCategory = {
        id: categoryId,
        name: 'Old Category',
        slug: 'old-category',
        isActive: true,
      };

      jest
        .spyOn(categoryRepository, 'findOne')
        .mockResolvedValueOnce(mockCategory as any) // First call to findCategoryById
        .mockResolvedValueOnce(null) // Second call to check if new slug exists
        .mockResolvedValueOnce({
          // Third call at the end to return updated category
          ...mockCategory,
          ...updateDto,
          slug: 'updated-category',
        } as any);
      jest
        .spyOn(categoryRepository, 'save')
        .mockResolvedValue({ ...mockCategory, ...updateDto } as any);

      const mockQueryBuilder = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue(undefined),
      };

      jest
        .spyOn(categoryRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);

      const result = await service.updateCategoryById(categoryId, updateDto);

      expect(result).toBeDefined();
      expect(categoryRepository.createQueryBuilder).toHaveBeenCalled();
    });

    it('should throw NotFoundException if category does not exist', async () => {
      const categoryId = 1;
      const updateDto = { name: 'Updated Category' };

      jest.spyOn(categoryRepository, 'findOne').mockResolvedValue(null);

      await expect(
        service.updateCategoryById(categoryId, updateDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if name already exists for another category', async () => {
      const categoryId = 1;
      const updateDto = { name: 'Existing Category' };
      const mockCategory = {
        id: categoryId,
        name: 'Old Category',
        isActive: true,
      };
      const mockExistingCategory = {
        id: 2,
        name: 'Existing Category',
        isActive: true,
      };

      jest
        .spyOn(categoryRepository, 'findOne')
        .mockResolvedValueOnce(mockCategory as any)
        .mockResolvedValueOnce(mockExistingCategory as any);

      await expect(
        service.updateCategoryById(categoryId, updateDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('removeCategoryById', () => {
    it('should soft delete category', async () => {
      const categoryId = 1;
      const mockCategory = { id: categoryId, isActive: true };

      jest
        .spyOn(categoryRepository, 'findOne')
        .mockResolvedValue(mockCategory as any);
      jest
        .spyOn(categoryRepository, 'save')
        .mockResolvedValue({ ...mockCategory, isActive: false } as any);

      await service.removeCategoryById(categoryId);

      expect(categoryRepository.save).toHaveBeenCalledWith({
        ...mockCategory,
        isActive: false,
      });
    });
  });

  describe('findCommentById', () => {
    it('should return comment if exists and is active', async () => {
      const commentId = 1;
      const mockComment = {
        id: commentId,
        content: 'Test comment',
        isActive: true,
        user: { id: 1 },
        post: { id: 1 },
      };

      jest
        .spyOn(commentRepository, 'findOne')
        .mockResolvedValue(mockComment as any);

      const result = await service.findCommentById(commentId);

      expect(result).toEqual(mockComment);
    });

    it('should throw NotFoundException if comment does not exist', async () => {
      const commentId = 1;

      jest.spyOn(commentRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findCommentById(commentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateComment', () => {
    it('should update comment if user is owner', async () => {
      const commentId = 1;
      const updateDto = { content: 'Updated content' };
      const user = { id: 1, roles: ['user'] } as UserEntity;
      const mockComment = {
        id: commentId,
        content: 'Old content',
        isActive: true,
        user: { id: 1 },
        post: { id: 1 },
      };

      jest
        .spyOn(service, 'findCommentById')
        .mockResolvedValueOnce(mockComment as any) // First call to check permissions
        .mockResolvedValueOnce({
          // Second call to get updated comment
          ...mockComment,
          ...updateDto,
        } as any);

      const mockQueryBuilder = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue(undefined),
      };

      jest
        .spyOn(commentRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);

      const result = await service.updateComment(commentId, updateDto, user);

      expect(result).toBeDefined();
      expect(commentRepository.createQueryBuilder).toHaveBeenCalled();
    });

    it('should update comment if user is admin', async () => {
      const commentId = 1;
      const updateDto = { content: 'Updated content' };
      const user = { id: 2, roles: ['admin'] } as UserEntity;
      const mockComment = {
        id: commentId,
        content: 'Old content',
        isActive: true,
        user: { id: 1 },
        post: { id: 1 },
      };

      jest
        .spyOn(service, 'findCommentById')
        .mockResolvedValueOnce(mockComment as any) // First call to check permissions
        .mockResolvedValueOnce({
          // Second call to get updated comment
          ...mockComment,
          ...updateDto,
        } as any);

      const mockQueryBuilder = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue(undefined),
      };

      jest
        .spyOn(commentRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);

      await service.updateComment(commentId, updateDto, user);

      expect(commentRepository.createQueryBuilder).toHaveBeenCalled();
    });

    it('should throw ForbiddenException if user cannot modify comment', async () => {
      const commentId = 1;
      const updateDto = { content: 'Updated content' };
      const user = { id: 2, roles: ['user'] } as UserEntity;
      const mockComment = {
        id: commentId,
        content: 'Old content',
        isActive: true,
        user: { id: 1 },
        post: { id: 1 },
      };

      jest
        .spyOn(service, 'findCommentById')
        .mockResolvedValue(mockComment as any);

      await expect(
        service.updateComment(commentId, updateDto, user),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('Helper methods', () => {
    it('should check if user is admin', () => {
      const adminUser = { roles: ['admin', 'user'] } as UserEntity;
      const regularUser = { roles: ['user'] } as UserEntity;

      // Access private method for testing
      const isAdminMethod = (service as any)._isAdmin.bind(service);

      expect(isAdminMethod(adminUser)).toBe(true);
      expect(isAdminMethod(regularUser)).toBe(false);
    });

    it('should check if user can modify comment', () => {
      const user = { id: 1, roles: ['user'] } as UserEntity;
      const admin = { id: 2, roles: ['admin'] } as UserEntity;
      const otherUser = { id: 3, roles: ['user'] } as UserEntity;
      const comment = { user: { id: 1 } } as CommentEntity;

      // Access private method for testing
      const canModifyMethod = (service as any)._canModifyComment.bind(service);

      expect(canModifyMethod(comment, user)).toBe(true); // Owner can modify
      expect(canModifyMethod(comment, admin)).toBe(true); // Admin can modify
      expect(canModifyMethod(comment, otherUser)).toBe(false); // Other user cannot modify
    });
  });
});
