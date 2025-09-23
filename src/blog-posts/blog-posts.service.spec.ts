import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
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
import { CreateCommentDto } from './dtos';

describe('BlogPostsService', () => {
  let service: BlogPostsService;
  let postRepository: Repository<PostEntity>;
  let categoryRepository: Repository<CategoryEntity>;
  let commentRepository: Repository<CommentEntity>;
  let likeRepository: Repository<LikeEntity>;
  let usersService: UsersService;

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
    usersService = module.get<UsersService>(UsersService);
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
});
