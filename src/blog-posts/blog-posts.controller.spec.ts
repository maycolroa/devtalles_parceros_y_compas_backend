import { Test, TestingModule } from '@nestjs/testing';

import { BlogPostsController } from './blog-posts.controller';
import { BlogPostsService } from './blog-posts.service';
import { PubSubService } from './graphql/pubsub.service';

describe('BlogPostsController', () => {
  let controller: BlogPostsController;
  let service: BlogPostsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BlogPostsController],
      providers: [
        {
          provide: BlogPostsService,
          useValue: {
            findAllPosts: jest
              .fn()
              .mockResolvedValue({ entities: [], counter: 0 }),
            findPostById: jest.fn(),
            findPostByIdSummary: jest.fn(),
            createPost: jest.fn(),
            updatePostById: jest.fn(),
            updatePostStatus: jest.fn(),
            removePostById: jest.fn(),
            findAllCategories: jest
              .fn()
              .mockResolvedValue({ entities: [], counter: 0 }),
            findCategoryById: jest.fn(),
            findPostsByCategoryId: jest.fn(),
            createCategory: jest.fn(),
            updateCategoryById: jest.fn(),
            removeCategoryById: jest.fn(),
            findCommentsByPostId: jest
              .fn()
              .mockResolvedValue({ entities: [], counter: 0 }),
            createComment: jest.fn(),
            updateComment: jest.fn(),
            removeComment: jest.fn(),
            createLike: jest.fn(),
            removeLikeByUserOrIp: jest.fn(),
            countLikesByPostId: jest.fn().mockResolvedValue(0),
          },
        },
        {
          provide: PubSubService,
          useValue: {
            publish: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<BlogPostsController>(BlogPostsController);
    service = module.get<BlogPostsService>(BlogPostsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should have called the service with correct parameter (findAllPosts)', async () => {
    const dto = {
      limit: 10,
      page: 1,
      sortBy: 'createdAt',
      sortOrder: 'DESC' as const,
    };

    jest.spyOn(service, 'findAllPosts');

    await controller.findAllPosts(dto);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.findAllPosts).toHaveBeenCalled();
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.findAllPosts).toHaveBeenCalledWith(dto);
  });

  it('should have called the service and check the result (findAllPosts)', async () => {
    const dto = {
      limit: 10,
      page: 1,
      sortBy: 'createdAt',
      sortOrder: 'DESC' as const,
    };
    const mockResult = {
      entities: [],
      counter: 0,
    };

    jest
      .spyOn(service, 'findAllPosts')
      .mockImplementation(() => Promise.resolve(mockResult));

    const result = await controller.findAllPosts(dto);

    expect(result.data).toBe(mockResult.entities);
    expect(result.meta?.pagination?.totalRecords).toBe(mockResult.counter);
  });

  it('should have called the service with correct id (findPostById)', async () => {
    const postId = 1;

    const spy = jest
      .spyOn(service, 'findPostByIdSummary')
      .mockImplementation(() => Promise.resolve({} as any));

    await controller.findPostById(postId);

    expect(spy).toHaveBeenCalledWith(postId);
  });

  it('should have called the service with correct data (createPost)', async () => {
    const createPostDto = {
      title: 'New Post',
      content: 'Content',
      excerpt: 'Excerpt',
      categoryIds: [1],
    };
    const mockUser = { id: 1 } as any;

    const spy = jest
      .spyOn(service, 'createPost')
      .mockImplementation(() => Promise.resolve({} as any));

    await controller.createPost(createPostDto, mockUser);

    expect(spy).toHaveBeenCalledWith(createPostDto, mockUser);
  });

  it('should have called the service with correct parameters (updatePost)', async () => {
    const postId = 1;
    const updatePostDto = { title: 'Updated Title' };

    const spy = jest
      .spyOn(service, 'updatePostById')
      .mockImplementation(() => Promise.resolve({} as any));

    await controller.updatePost(postId, updatePostDto);

    expect(spy).toHaveBeenCalledWith(postId, updatePostDto);
  });

  it('should have called the service with correct parameters (updatePostStatus)', async () => {
    const postId = 1;
    const updateStatusDto = { status: 'PUBLISHED' as any };

    const spy = jest
      .spyOn(service, 'updatePostStatus')
      .mockImplementation(() => Promise.resolve({} as any));

    await controller.updatePostStatus(postId, updateStatusDto);

    expect(spy).toHaveBeenCalledWith(postId, updateStatusDto.status);
  });

  it('should have called delete with the correct id (removePost)', async () => {
    const postId = 1;

    const spy = jest
      .spyOn(service, 'removePostById')
      .mockImplementation(() => Promise.resolve());

    await controller.removePost(postId);

    expect(spy).toHaveBeenCalledWith(postId);
  });

  // Categories tests
  it('should have called the service with correct parameter (findAllCategories)', async () => {
    const dto = { limit: 10, page: 1 };

    jest.spyOn(service, 'findAllCategories');

    await controller.findAllCategories(dto);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.findAllCategories).toHaveBeenCalledWith(dto);
  });

  it('should have called the service with correct id (findCategoryById)', async () => {
    const categoryId = 1;

    const spy = jest
      .spyOn(service, 'findCategoryById')
      .mockImplementation(() => Promise.resolve({} as any));

    await controller.findCategoryById(categoryId);

    expect(spy).toHaveBeenCalledWith(categoryId);
  });

  it('should have called the service with correct data (createCategory)', async () => {
    const createCategoryDto = {
      name: 'New Category',
      description: 'Description',
    };

    const spy = jest
      .spyOn(service, 'createCategory')
      .mockImplementation(() => Promise.resolve({} as any));

    await controller.createCategory(createCategoryDto);

    expect(spy).toHaveBeenCalledWith(createCategoryDto);
  });

  it('should have called the service with correct parameters (updateCategory)', async () => {
    const categoryId = 1;
    const updateCategoryDto = { name: 'Updated Category' };

    const spy = jest
      .spyOn(service, 'updateCategoryById')
      .mockImplementation(() => Promise.resolve({} as any));

    await controller.updateCategory(categoryId, updateCategoryDto);

    expect(spy).toHaveBeenCalledWith(categoryId, updateCategoryDto);
  });

  it('should have called delete with the correct id (removeCategory)', async () => {
    const categoryId = 1;

    const spy = jest
      .spyOn(service, 'removeCategoryById')
      .mockImplementation(() => Promise.resolve());

    await controller.removeCategory(categoryId);

    expect(spy).toHaveBeenCalledWith(categoryId);
  });

  // Comments tests
  it('should have called the service with correct parameters (findCommentsByPostId)', async () => {
    const postId = 1;
    const dto = {
      limit: 10,
      page: 1,
      sortBy: 'createdAt',
      sortOrder: 'DESC' as const,
    };

    jest.spyOn(service, 'findCommentsByPostId');

    await controller.findCommentsByPostId(postId, dto);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.findCommentsByPostId).toHaveBeenCalledWith(postId, dto);
  });

  it('should have called the service with correct data (createComment)', async () => {
    const postId = 1;
    const createCommentDto = {
      content: 'Great post!',
      user: 'John Doe',
    };
    const mockUser = { id: 1 } as any;

    const spy = jest
      .spyOn(service, 'createComment')
      .mockImplementation(() => Promise.resolve({} as any));

    await controller.createComment(postId, createCommentDto, mockUser);

    expect(spy).toHaveBeenCalledWith(mockUser, postId, createCommentDto);
  });

  it('should have called the service with correct parameters (updateComment)', async () => {
    const commentId = 1;
    const updateCommentDto = { content: 'Updated comment' };
    const mockUser = { id: 1 } as any;

    const spy = jest
      .spyOn(service, 'updateComment')
      .mockImplementation(() => Promise.resolve({} as any));

    await controller.updateComment(commentId, updateCommentDto, mockUser);

    expect(spy).toHaveBeenCalledWith(commentId, updateCommentDto, mockUser);
  });

  it('should have called delete with the correct parameters (removeComment)', async () => {
    const commentId = 1;
    const mockUser = { id: 1 } as any;

    const spy = jest
      .spyOn(service, 'removeComment')
      .mockImplementation(() => Promise.resolve());

    await controller.removeComment(commentId, mockUser);

    expect(spy).toHaveBeenCalledWith(commentId, mockUser);
  });

  it('should have called the service with correct id (findLikesByPostId)', async () => {
    const postId = 1;

    const spy = jest
      .spyOn(service, 'countLikesByPostId')
      .mockImplementation(() => Promise.resolve(5));

    const result = await controller.findLikesByPostId(postId);

    expect(spy).toHaveBeenCalledWith(postId);
    expect(result.count).toBe(5);
  });

  // Likes tests
  it('should have called the service with correct data (likePost)', async () => {
    const postId = 1;
    const createLikeDto = {};
    const ip = '127.0.0.1';
    const userAgent = 'Mozilla/5.0';
    const mockUser = null; // Anonymous user

    const spy = jest
      .spyOn(service, 'createLike')
      .mockImplementation(() => Promise.resolve({} as any));

    const pubSubSpy = jest.spyOn(controller['pubSubService'], 'publish');

    await controller.likePost(postId, createLikeDto, ip, userAgent, mockUser);

    expect(spy).toHaveBeenCalledWith(undefined, postId, {
      userAgent,
      isAnonymous: true,
      ipAddress: ip,
      ...createLikeDto,
    });
    expect(pubSubSpy).toHaveBeenCalled();
  });

  it('should have called the service with correct parameters (unlikePost)', async () => {
    const postId = 1;
    const ip = '127.0.0.1';
    const mockUser = null; // Anonymous user

    const spy = jest
      .spyOn(service, 'removeLikeByUserOrIp')
      .mockImplementation(() => Promise.resolve());

    const pubSubSpy = jest.spyOn(controller['pubSubService'], 'publish');

    await controller.unlikePost(postId, ip, mockUser);

    expect(spy).toHaveBeenCalledWith(undefined, postId, ip);
    expect(pubSubSpy).toHaveBeenCalled();
  });
});
