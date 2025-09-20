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
import { ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';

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
import {
  CreatePostDto,
  PostsPaginationDto,
  UpdatePostDto,
  UpdatePostStatusDto,
} from './dtos/posts';
import { GetUser } from '../user/decorators/get-user.decorator';
import { GetUserOptional } from '../user/decorators/get-user-optional.decorator';
import { OptionalJwtAuthGuard } from '../user/decorators/optional-jwt-auth.guard';
import { UserEntity } from '../user/entities/user.entity';
import { ICategory, IComment, IPost } from './interfaces';
import { IPostWithoutContent } from './interfaces/post-without-content.interface';
import {
  CommentsPaginationDto,
  CreateCommentDto,
  CreateLikeDto,
  UpdateCommentDto,
} from './dtos/comments';
import { PubSubService } from './graphql/pubsub.service';

@ApiTags('Posts')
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
          name: categoryPaginationDto.name,
        },
      },
    };
  }

  @Get('categories/:id')
  async findCategoryById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CategoryEntity> {
    return this.blogPostsService.findCategoryById(id);
  }

  @Get('categories/:id/posts')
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
          page: categoryPostsPaginationDto.page || 1,
          lastPage: Math.ceil(
            counter / (categoryPostsPaginationDto.limit || 10),
          ),
        },
      },
    };
  }

  @Post('categories')
  @HttpCode(HttpStatus.CREATED)
  async createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<CategoryEntity> {
    return this.blogPostsService.createCategory(createCategoryDto);
  }

  @Patch('categories/:id')
  async updateCategory(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<CategoryEntity> {
    return this.blogPostsService.updateCategoryById(id, updateCategoryDto);
  }

  @Delete('categories/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeCategory(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.blogPostsService.removeCategoryById(id);
  }

  // ================================
  // POSTS ENDPOINTS
  // ================================

  @Get()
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
        },
      },
    };
  }

  @Get(':id')
  async findPostById(@Param('id', ParseIntPipe) id: number): Promise<IPost> {
    return this.blogPostsService.findPostByIdSummary(id);
  }

  @Get(':id/comments')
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
          page: commentsPaginationDto.page || 1,
          lastPage: Math.ceil(counter / (commentsPaginationDto.limit || 10)),
          sortBy: commentsPaginationDto.sortBy,
          sortOrder: commentsPaginationDto.sortOrder,
        },
      },
    };
  }

  @Get(':id/likes')
  async findLikesByPostId(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ count: number }> {
    const likesCount = await this.blogPostsService.countLikesByPostId(id);
    return {
      count: likesCount,
    };
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.CREATED)
  async createPost(
    @Body() createPostDto: CreatePostDto,
    @GetUser() user: UserEntity,
  ): Promise<PostEntity> {
    return this.blogPostsService.createPost(createPostDto, user);
  }

  // [PEND] agregar el guard de auth
  @Patch(':id')
  async updatePost(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePostDto: UpdatePostDto,
  ): Promise<PostEntity> {
    return this.blogPostsService.updatePostById(id, updatePostDto);
  }

  // [PEND] agregar el guard de auth
  @Patch(':id/status')
  async updatePostStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePostStatusDto: UpdatePostStatusDto,
  ): Promise<PostEntity> {
    return this.blogPostsService.updatePostStatus(
      id,
      updatePostStatusDto.status,
    );
  }

  // [PEND] agregar el guard de auth
  // [PEND] solo admin puede eliminar
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removePost(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.blogPostsService.removePostById(id);
  }

  // ================================
  // COMMENTS ENDPOINTS
  // ================================
  @Post(':id/comments')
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
  @UseGuards(AuthGuard('jwt'))
  async updateComment(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCommentDto: UpdateCommentDto,
    @GetUser() user: UserEntity,
  ): Promise<IComment> {
    return this.blogPostsService.updateComment(id, updateCommentDto, user);
  }

  @Delete('comments/:id')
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
