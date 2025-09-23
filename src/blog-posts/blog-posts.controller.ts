import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Ip,
  Headers,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiNoContentResponse,
} from '@nestjs/swagger';

import { BlogPostsService } from './blog-posts.service';
import {
  CategoryEntity,
  CommentEntity,
  LikeEntity,
  PostEntity,
} from './entities';
import {
  CategoryPaginationDto,
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryPostsPaginationDto,
} from './dtos/categories';
import { IBaseResponse } from '../common/interfaces';
import { ICategory, IComment, IPost, IPostWithoutContent } from './interfaces';
import { PubSubService } from './graphql/pubsub.service';
import {
  CreateLikeDto,
  CreatePostDto,
  PostsPaginationDto,
  UpdatePostDto,
  UpdatePostStatusDto,
} from './dtos/posts';
import {
  CommentsPaginationDto,
  CreateCommentDto,
  UpdateCommentDto,
} from './dtos/comments';
import { GetUser } from '../user/decorators/get-user.decorator';
import { OptionalJwtAuthGuard } from '../user/decorators/optional-jwt-auth.guard';
import { GetUserOptional } from '../user/decorators/get-user-optional.decorator';
import { UserEntity } from '../user/entities';

@ApiTags('Blog Posts')
@Controller('posts')
export class BlogPostsController {
  constructor(
    private readonly blogPostsService: BlogPostsService,
    private readonly pubSubService: PubSubService,
  ) {}

  // ================================
  // CATEGORIES ENDPOINTS
  // ================================

  @Get('categories')
  @ApiOperation({
    summary: 'Get all categories',
    description:
      'Retrieves a paginated list of all active categories with post counts.',
  })
  @ApiOkResponse({
    description: 'Categories retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/CategoryEntity' },
        },
        meta: {
          type: 'object',
          properties: {
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'number', example: 1 },
                lastPage: { type: 'number', example: 5 },
                totalRecords: { type: 'number', example: 45 },
                name: { type: 'string', example: 'tech' },
              },
            },
          },
        },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Invalid pagination parameters' })
  async findAllCategories(
    @Query() categoryPaginationDto: CategoryPaginationDto,
  ): Promise<IBaseResponse<ICategory[]>> {
    const { entities, counter } = await this.blogPostsService.findAllCategories(
      categoryPaginationDto,
    );

    return {
      data: entities,
      meta: {
        pagination: {
          page: categoryPaginationDto.page || 1,
          lastPage: Math.ceil(counter / (categoryPaginationDto.limit || 10)),
          totalRecords: counter,
          name: categoryPaginationDto.name,
        },
      },
    };
  }

  @Get('categories/:id')
  @ApiOperation({
    summary: 'Get category by ID',
    description: 'Retrieves a specific category by its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Category ID',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Category found successfully',
    type: CategoryEntity,
  })
  @ApiNotFoundResponse({ description: 'Category not found' })
  async findCategoryById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CategoryEntity> {
    return this.blogPostsService.findCategoryById(id);
  }

  @Get('categories/:id/posts')
  @ApiOperation({
    summary: 'Get posts by category',
    description:
      'Retrieves a paginated list of posts belonging to a specific category.',
  })
  @ApiParam({
    name: 'id',
    description: 'Category ID',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Posts retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/PostEntity' },
        },
        meta: {
          type: 'object',
          properties: {
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'number', example: 1 },
                lastPage: { type: 'number', example: 10 },
                totalRecords: { type: 'number', example: 95 },
                sortBy: { type: 'string', example: 'createdAt' },
                sortOrder: { type: 'string', example: 'DESC' },
                search: { type: 'string', example: 'javascript' },
                status: { type: 'string', example: 'PUBLISHED' },
                isFeatured: { type: 'boolean', example: true },
              },
            },
          },
        },
      },
    },
  })
  @ApiNotFoundResponse({ description: 'Category not found' })
  async findPostsByCategory(
    @Param('id', ParseIntPipe) categoryId: number,
    @Query() categoryPostsPaginationDto: CategoryPostsPaginationDto,
  ): Promise<IBaseResponse<IPostWithoutContent[]>> {
    const { entities, counter } =
      await this.blogPostsService.findPostsByCategoryId(
        categoryId,
        categoryPostsPaginationDto,
      );

    return {
      data: entities,
      meta: {
        pagination: {
          page: categoryPostsPaginationDto.page,
          lastPage: Math.ceil(counter / categoryPostsPaginationDto.limit),
          totalRecords: counter,
          sortBy: categoryPostsPaginationDto.sortBy,
          sortOrder: categoryPostsPaginationDto.sortOrder,
          search: categoryPostsPaginationDto.search,
          status: categoryPostsPaginationDto.status,
          isFeatured: categoryPostsPaginationDto.isFeatured,
        },
      },
    };
  }

  @Post('categories')
  @ApiOperation({
    summary: 'Create new category',
    description: 'Creates a new blog category. Requires admin privileges.',
  })
  @ApiCreatedResponse({
    description: 'Category created successfully',
    type: CategoryEntity,
  })
  @ApiBadRequestResponse({
    description: 'Invalid data or category name already exists',
  })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Admin privileges required' })
  @HttpCode(HttpStatus.CREATED)
  async createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<CategoryEntity> {
    return this.blogPostsService.createCategory(createCategoryDto);
  }

  @Patch('categories/:id')
  @ApiOperation({
    summary: 'Update category',
    description: 'Updates an existing category. Requires admin privileges.',
  })
  @ApiParam({
    name: 'id',
    description: 'Category ID to update',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Category updated successfully',
    type: CategoryEntity,
  })
  @ApiBadRequestResponse({
    description: 'Invalid data or category name already exists',
  })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Admin privileges required' })
  @ApiNotFoundResponse({ description: 'Category not found' })
  async updateCategory(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<CategoryEntity> {
    return this.blogPostsService.updateCategoryById(id, updateCategoryDto);
  }

  @Delete('categories/:id')
  @ApiOperation({
    summary: 'Delete category',
    description:
      'Soft deletes a category (marks as inactive). Requires admin privileges.',
  })
  @ApiParam({
    name: 'id',
    description: 'Category ID to delete',
    example: 1,
    type: Number,
  })
  @ApiNoContentResponse({ description: 'Category deleted successfully' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Admin privileges required' })
  @ApiNotFoundResponse({ description: 'Category not found' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeCategory(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.blogPostsService.removeCategoryById(id);
  }

  // ================================
  // POSTS ENDPOINTS
  // ================================

  @Get()
  @ApiOperation({
    summary: 'Get all posts',
    description:
      'Retrieves a paginated list of published posts with filtering and sorting options.',
  })
  @ApiOkResponse({
    description: 'Posts retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/PostEntity' },
        },
        meta: {
          type: 'object',
          properties: {
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'number', example: 1 },
                lastPage: { type: 'number', example: 15 },
                totalRecords: { type: 'number', example: 145 },
                sortBy: { type: 'string', example: 'createdAt' },
                sortOrder: { type: 'string', example: 'DESC' },
                search: { type: 'string', example: 'javascript' },
              },
            },
          },
        },
      },
    },
  })
  async findAllPosts(
    @Query() postsPaginationDto: PostsPaginationDto,
  ): Promise<IBaseResponse<IPostWithoutContent[]>> {
    const { entities, counter } =
      await this.blogPostsService.findAllPosts(postsPaginationDto);

    return {
      data: entities,
      meta: {
        pagination: {
          page: postsPaginationDto.page,
          lastPage: Math.ceil(counter / postsPaginationDto.limit),
          totalRecords: counter,
          sortBy: postsPaginationDto.sortBy,
          sortOrder: postsPaginationDto.sortOrder,
          search: postsPaginationDto.search,
        },
      },
    };
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get post by ID',
    description:
      'Retrieves a specific post by its ID with full content, comments, and likes.',
  })
  @ApiParam({
    name: 'id',
    description: 'Post ID',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Post retrieved successfully',
    type: PostEntity,
  })
  @ApiNotFoundResponse({ description: 'Post not found' })
  async findPostById(@Param('id', ParseIntPipe) id: number): Promise<IPost> {
    return this.blogPostsService.findPostByIdSummary(id);
  }

  @Get(':id/comments')
  @ApiOperation({
    summary: 'Get post comments',
    description: 'Retrieves a paginated list of comments for a specific post.',
  })
  @ApiParam({
    name: 'id',
    description: 'Post ID',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Comments retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/CommentEntity' },
        },
        meta: {
          type: 'object',
          properties: {
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'number', example: 1 },
                lastPage: { type: 'number', example: 3 },
                totalRecords: { type: 'number', example: 25 },
                sortBy: { type: 'string', example: 'createdAt' },
                sortOrder: { type: 'string', example: 'DESC' },
              },
            },
          },
        },
      },
    },
  })
  @ApiNotFoundResponse({ description: 'Post not found' })
  async findCommentsByPostId(
    @Param('id', ParseIntPipe) id: number,
    @Query() commentsPaginationDto: CommentsPaginationDto,
  ): Promise<IBaseResponse<IComment[]>> {
    const { entities, counter } =
      await this.blogPostsService.findCommentsByPostId(
        id,
        commentsPaginationDto,
      );

    return {
      data: entities,
      meta: {
        pagination: {
          page: commentsPaginationDto.page,
          lastPage: Math.ceil(counter / commentsPaginationDto.limit),
          totalRecords: counter,
          sortBy: commentsPaginationDto.sortBy,
          sortOrder: commentsPaginationDto.sortOrder,
        },
      },
    };
  }

  @Get(':id/likes')
  @ApiOperation({
    summary: 'Get post likes count',
    description: 'Retrieves the total number of likes for a specific post.',
  })
  @ApiParam({
    name: 'id',
    description: 'Post ID',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Likes count retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        count: { type: 'number', example: 42 },
      },
    },
  })
  @ApiNotFoundResponse({ description: 'Post not found' })
  async findLikesByPostId(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ count: number }> {
    return {
      count: await this.blogPostsService.countLikesByPostId(id),
    };
  }

  @Post()
  @ApiOperation({
    summary: 'Create new post',
    description: 'Creates a new blog post. Requires authentication.',
  })
  @ApiBearerAuth()
  @ApiCreatedResponse({
    description: 'Post created successfully',
    type: PostEntity,
  })
  @ApiBadRequestResponse({
    description: 'Invalid data or categories not found',
  })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.CREATED)
  async createPost(
    @Body() createPostDto: CreatePostDto,
    @GetUser() user: UserEntity,
  ): Promise<PostEntity> {
    return this.blogPostsService.createPost(createPostDto, user);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update post',
    description:
      'Updates an existing post. Requires author or admin privileges.',
  })
  @ApiParam({
    name: 'id',
    description: 'Post ID to update',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Post updated successfully',
    type: PostEntity,
  })
  @ApiBadRequestResponse({ description: 'Invalid data or slug already exists' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Insufficient privileges' })
  @ApiNotFoundResponse({ description: 'Post not found' })
  async updatePost(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePostDto: UpdatePostDto,
  ): Promise<PostEntity> {
    return this.blogPostsService.updatePostById(id, updatePostDto);
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Update post status',
    description:
      'Updates the publication status of a post. Requires author or admin privileges.',
  })
  @ApiParam({
    name: 'id',
    description: 'Post ID',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Post status updated successfully',
    type: PostEntity,
  })
  @ApiBadRequestResponse({ description: 'Invalid status value' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Insufficient privileges' })
  @ApiNotFoundResponse({ description: 'Post not found' })
  async updatePostStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePostStatusDto: UpdatePostStatusDto,
  ): Promise<PostEntity> {
    return this.blogPostsService.updatePostStatus(
      id,
      updatePostStatusDto.status,
    );
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete post',
    description:
      'Soft deletes a post (marks as inactive). Requires author or admin privileges.',
  })
  @ApiParam({
    name: 'id',
    description: 'Post ID to delete',
    example: 1,
    type: Number,
  })
  @ApiNoContentResponse({ description: 'Post deleted successfully' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Admin privileges required' })
  @ApiNotFoundResponse({ description: 'Post not found' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async removePost(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.blogPostsService.removePostById(id);
  }

  // ================================
  // COMMENTS ENDPOINTS
  // ================================

  @Post(':id/comments')
  @ApiOperation({
    summary: 'Create comment',
    description: 'Creates a new comment on a post. Requires authentication.',
  })
  @ApiParam({
    name: 'id',
    description: 'Post ID to comment on',
    example: 1,
    type: Number,
  })
  @ApiBearerAuth()
  @ApiCreatedResponse({
    description: 'Comment created successfully',
    type: CommentEntity,
  })
  @ApiBadRequestResponse({ description: 'Invalid comment content' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiNotFoundResponse({ description: 'Post not found' })
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(AuthGuard('jwt'))
  async createComment(
    @Param('id', ParseIntPipe) postId: number,
    @Body() createCommentDto: CreateCommentDto,
    @GetUser() user: UserEntity,
  ): Promise<IComment> {
    return this.blogPostsService.createComment(user, postId, createCommentDto);
  }

  @Patch('comments/:id')
  @ApiOperation({
    summary: 'Update comment',
    description: 'Updates a comment. Only comment author or admin can update.',
  })
  @ApiParam({
    name: 'id',
    description: 'Comment ID to update',
    example: 1,
    type: Number,
  })
  @ApiBearerAuth()
  @ApiOkResponse({
    description: 'Comment updated successfully',
    type: CommentEntity,
  })
  @ApiBadRequestResponse({ description: 'Invalid comment content' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Can only update own comments' })
  @ApiNotFoundResponse({ description: 'Comment not found' })
  @UseGuards(AuthGuard('jwt'))
  async updateComment(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCommentDto: UpdateCommentDto,
    @GetUser() user: UserEntity,
  ): Promise<IComment> {
    return this.blogPostsService.updateComment(id, updateCommentDto, user);
  }

  @Delete('comments/:id')
  @ApiOperation({
    summary: 'Delete comment',
    description:
      'Soft deletes a comment. Only comment author or admin can delete.',
  })
  @ApiParam({
    name: 'id',
    description: 'Comment ID to delete',
    example: 1,
    type: Number,
  })
  @ApiBearerAuth()
  @ApiNoContentResponse({ description: 'Comment deleted successfully' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Can only delete own comments' })
  @ApiNotFoundResponse({ description: 'Comment not found' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard('jwt'))
  async removeComment(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() user: UserEntity,
  ): Promise<void> {
    return this.blogPostsService.removeComment(id, user);
  }

  // ================================
  // LIKES ENDPOINTS
  // ================================

  @Post(':id/like')
  @ApiOperation({
    summary: 'Like post',
    description:
      'Adds a like to a post. Can be done by authenticated users or anonymously.',
  })
  @ApiParam({
    name: 'id',
    description: 'Post ID to like',
    example: 1,
    type: Number,
  })
  @ApiCreatedResponse({
    description: 'Like added successfully',
    type: LikeEntity,
  })
  @ApiBadRequestResponse({ description: 'Already liked by this user/IP' })
  @ApiNotFoundResponse({ description: 'Post not found' })
  @UseGuards(OptionalJwtAuthGuard)
  async likePost(
    @Param('id', ParseIntPipe) postId: number,
    @Body() createLikeDto: CreateLikeDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
    @GetUserOptional() user: UserEntity | null,
  ): Promise<LikeEntity> {
    const likeData = {
      userAgent,
      isAnonymous: !user?.id,
      // Only include ipAddress for anonymous users
      ...(user?.id ? {} : { ipAddress }),
      ...createLikeDto,
    };

    const like = await this.blogPostsService.createLike(
      user?.id,
      postId,
      likeData,
    );

    // Emit GraphQL subscription event
    const totalLikes = await this.blogPostsService.countLikesByPostId(postId);
    await this.pubSubService.publish('POST_LIKED', {
      postLiked: {
        postId,
        totalLikes,
      },
    });

    return like;
  }

  @Post(':id/unlike')
  @ApiOperation({
    summary: 'Unlike post',
    description:
      'Removes a like from a post. Can be done by authenticated users or anonymously.',
  })
  @ApiParam({
    name: 'id',
    description: 'Post ID to unlike',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Like removed successfully',
  })
  @ApiNotFoundResponse({ description: 'Post not found or like not found' })
  @UseGuards(OptionalJwtAuthGuard)
  async unlikePost(
    @Param('id', ParseIntPipe) postId: number,
    @Ip() ipAddress: string,
    @GetUserOptional() user: UserEntity | null,
  ): Promise<void> {
    await this.blogPostsService.removeLikeByUserOrIp(
      user?.id,
      postId,
      // Only include ipAddress for anonymous users
      user ? undefined : ipAddress,
    );

    // Emit GraphQL subscription event
    const totalLikes = await this.blogPostsService.countLikesByPostId(postId);
    await this.pubSubService.publish('POST_UNLIKED', {
      postUnliked: {
        postId,
        totalLikes,
      },
    });
  }
}
