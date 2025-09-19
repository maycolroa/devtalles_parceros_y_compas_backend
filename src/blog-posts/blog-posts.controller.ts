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
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';

import { BlogPostsService } from './blog-posts.service';
import { CreateCommentDto, UpdateCommentDto, CreateLikeDto } from './dtos';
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
  PostsPaginatioDto,
  UpdatePostDto,
  UpdatePostStatusDto,
} from './dtos/posts';
import { GetUser } from '../user/decorators/get-user.decorator';
import { User } from '../user/entities/user.entity';

@ApiTags('Posts')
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
          page: categoryPaginationDto.page || 1,
          lastPage: Math.ceil(counter / (categoryPaginationDto.limit || 10)),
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
    @Query() paginationDto: CategoryPostsPaginationDto,
  ): Promise<IBaseResponse<PostEntity[]>> {
    const { entities, counter } =
      await this.blogPostsService.findPostsByCategoryId(
        categoryId,
        paginationDto,
      );

    return {
      data: entities,
      meta: {
        pagination: {
          page: paginationDto.page || 1,
          lastPage: Math.ceil(counter / (paginationDto.limit || 10)),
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
    @Query() postsPaginatioDto: PostsPaginatioDto,
  ): Promise<IBaseResponse<PostEntity[]>> {
    const { entities, counter } =
      await this.blogPostsService.findAllPosts(postsPaginatioDto);

    return {
      data: entities,
      meta: {
        pagination: {
          page: postsPaginatioDto.page || 1,
          lastPage: Math.ceil(counter / (postsPaginatioDto.limit || 10)),
        },
      },
    };
  }

  @Get(':id')
  async findPostById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<PostEntity> {
    return this.blogPostsService.findPostById(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.CREATED)
  async createPost(
    @Body() createPostDto: CreatePostDto,
    @GetUser() user: User,
  ): Promise<PostEntity> {
    return this.blogPostsService.createPost(createPostDto, user);
  }

  @Patch(':id')
  async updatePost(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePostDto: UpdatePostDto,
  ): Promise<PostEntity> {
    return this.blogPostsService.updatePostById(id, updatePostDto);
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Cambiar el status de un post',
    description:
      'Cambia el status de un post específico. El campo publishedAt se maneja automáticamente.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del post',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Status del post actualizado exitosamente',
    type: PostEntity,
  })
  @ApiResponse({
    status: 404,
    description: 'Post no encontrado',
  })
  @ApiResponse({
    status: 400,
    description: 'Datos de entrada inválidos',
  })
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
    @GetUser() user: User,
  ): Promise<CommentEntity> {
    return this.blogPostsService.createComment(postId, createCommentDto, user);
  }

  @Patch('comments/:id')
  async updateComment(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCommentDto: UpdateCommentDto,
  ): Promise<CommentEntity> {
    return this.blogPostsService.updateComment(id, updateCommentDto);
  }

  @Delete('comments/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeComment(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.blogPostsService.removeComment(id);
  }

  // ================================
  // LIKES ENDPOINTS
  // ================================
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
      isAnonymous: !createLikeDto?.userId,
      ...createLikeDto,
    };

    return this.blogPostsService.createLike(likeData);
  }

  @Post(':id/unlike')
  async unlikePost(
    @Param('id', ParseIntPipe) postId: number,
    @Body() body: { userId?: string },
    @Ip() ipAddress: string,
  ): Promise<void> {
    return this.blogPostsService.removeLikeByUserOrIp(
      postId,
      body?.userId,
      ipAddress,
    );
  }
}
