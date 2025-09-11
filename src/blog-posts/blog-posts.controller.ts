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
} from '@nestjs/common';

import { BlogPostsService } from './blog-posts.service';
import {
  CreatePostDto,
  UpdatePostDto,
  CreateCommentDto,
  UpdateCommentDto,
  CreateLikeDto,
  PostsPaginatioDto,
  PostSummaryDto,
  PostDetailDto,
} from './dtos';
import { CategoryEntity, CommentEntity, LikeEntity } from './entities';
import {
  CategoryPaginationDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dtos/categories';
import { IBaseResponse } from '../common/interfaces';

@Controller('posts')
export class BlogPostsController {
  constructor(private readonly blogPostsService: BlogPostsService) {}

  // ================================
  // CATEGORIES ENDPOINTS
  // ================================

  @Get('categories')
  async findAllCategories(
    @Query() categoryPaginationDto: CategoryPaginationDto,
  ): Promise<IBaseResponse<CategoryEntity[]>> {
    const { entities, counter } = await this.blogPostsService.findAllCategories(
      categoryPaginationDto,
    );

    return {
      data: entities,
      meta: {
        pagination: {
          page: categoryPaginationDto.page,
          lastPage: Math.ceil(counter / categoryPaginationDto.limit),
        },
      },
    };
  }

  @Get('categories/:id')
  async findOneCategory(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CategoryEntity> {
    return this.blogPostsService.findOneCategory(id);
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
    return this.blogPostsService.updateCategory(id, updateCategoryDto);
  }

  @Delete('categories/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeCategory(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.blogPostsService.removeCategory(id);
  }

  // ================================
  // POSTS ENDPOINTS
  // ================================

  @Get()
  async findAllPosts(
    @Query() postsPaginatioDto: PostsPaginatioDto,
  ): Promise<IBaseResponse<PostSummaryDto[]>> {
    const { entities, counter } =
      await this.blogPostsService.findAllPosts(postsPaginatioDto);

    return {
      data: entities,
      meta: {
        pagination: {
          page: postsPaginatioDto.page,
          lastPage: Math.ceil(counter / postsPaginatioDto.limit),
        },
      },
    };
  }

  @Get(':id')
  async findOnePost(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<PostDetailDto> {
    return this.blogPostsService.findOnePost(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPost(
    @Body() createPostDto: CreatePostDto,
  ): Promise<PostDetailDto> {
    return this.blogPostsService.createPost(createPostDto);
  }

  @Patch(':id')
  async updatePost(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePostDto: UpdatePostDto,
  ): Promise<PostDetailDto> {
    return this.blogPostsService.updatePost(id, updatePostDto);
  }

  // [HERE]
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removePost(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.blogPostsService.removePost(id);
  }

  // ================================
  // COMMENTS ENDPOINTS
  // ================================

  // [PEND]
  @Post('comments')
  @HttpCode(HttpStatus.CREATED)
  async createComment(
    @Body() createCommentDto: CreateCommentDto,
  ): Promise<CommentEntity> {
    return this.blogPostsService.createComment(createCommentDto);
  }

  // [PEND]
  @Patch('comments/:id')
  async updateComment(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCommentDto: UpdateCommentDto,
  ): Promise<CommentEntity> {
    return this.blogPostsService.updateComment(id, updateCommentDto);
  }

  // [PEND]
  @Delete('comments/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeComment(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.blogPostsService.removeComment(id);
  }

  // ================================
  // LIKES ENDPOINTS
  // ================================
  // [PEND]
  @Post(':id/like')
  async likePost(
    @Param('id', ParseIntPipe) postId: number,
    @Body() createLikeDto: Partial<CreateLikeDto>,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
  ): Promise<LikeEntity> {
    const likeData: CreateLikeDto = {
      postId,
      ipAddress,
      userAgent,
      isAnonymous: !createLikeDto.user,
      ...createLikeDto,
    };

    return this.blogPostsService.createLike(likeData);
  }

  // [PEND]
  @Delete(':id/unlike')
  @HttpCode(HttpStatus.NO_CONTENT)
  async unlikePost(
    @Param('id', ParseIntPipe) postId: number,
    @Body() body: { user?: string },
    @Ip() ipAddress: string,
  ): Promise<void> {
    return this.blogPostsService.removeLikeByUserOrIp(
      postId,
      body.user,
      ipAddress,
    );
  }

  // [PEND]
  @Delete('likes/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeLike(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.blogPostsService.removeLike(id);
  }
}
