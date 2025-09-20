import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  PostEntity,
  CategoryEntity,
  CommentEntity,
  LikeEntity,
} from './entities';
import { generateSlug, generateUniqueSlug } from '../common/utils';
import {
  CategoryPaginationDto,
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryPostsPaginationDto,
} from './dtos/categories';
import { CreatePostDto, PostsPaginationDto, UpdatePostDto } from './dtos/posts';
import { PostStatus } from './enums';
import { UserEntity } from '../user/entities';
import { IPostWithoutContent } from './interfaces/post-without-content.interface';
import { ICategory, IComment, IPost } from './interfaces';
import {
  CommentsPaginationDto,
  CreateCommentDto,
  CreateLikeDto,
  UpdateCommentDto,
} from './dtos/comments';
import { UsersService } from '../user/user.service';

@Injectable()
export class BlogPostsService {
  constructor(
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<PostEntity>,

    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,

    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,

    @InjectRepository(LikeEntity)
    private readonly likeRepository: Repository<LikeEntity>,

    private readonly usersService: UsersService,
  ) {}

  // ================================
  // HELPER METHODS
  // ================================

  private _transformPostToSummary(post: PostEntity): IPostWithoutContent {
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      status: post.status,
      isFeatured: post.isFeatured,
      viewsCount: post.viewsCount,
      publishedAt: post.publishedAt,
      categories: post.categories.map((category) =>
        this._transformCategoryToDto(category, 0),
      ),
      author: {
        id: post.author.id,
        email: post.author.email,
        fullName: post.author.fullName,
      },
      likesCount: (post as any).likesCount || 0,
      commentsCount: (post as any).commentsCount || 0,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  }

  private _transformCategoryToDto(
    category: CategoryEntity,
    postsCount?: number,
  ): ICategory {
    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      color: category.color,
      postsCount: postsCount !== undefined ? Number(postsCount) : 0,
    };
  }

  private _transformCommentToSummary(comment: any): IComment {
    return {
      id: comment.id,
      content: comment.content,
      user: {
        id: comment.user.id,
        email: comment.user.email,
        fullName: comment.user.fullName,
      },
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
    };
  }

  private _transformPostByIdToSummary(post: PostEntity): IPost {
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt,
      status: post.status,
      isFeatured: post.isFeatured,
      isActive: post.isActive,
      viewsCount: post.viewsCount,
      author: {
        id: post.author.id,
        email: post.author.email,
        fullName: post.author.fullName,
      },
      publishedAt: post.publishedAt,
      categories: post.categories.map((category) =>
        this._transformCategoryToDto(category, 0),
      ),
      likesCount: post.likes?.length || 0,
      commentsCount: post.comments?.length || 0,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  }

  // ================================
  // POSTS METHODS
  // ================================

  async findAllPosts(
    postsPaginatioDto: PostsPaginationDto,
  ): Promise<{ entities: IPostWithoutContent[]; counter: number }> {
    const {
      page,
      limit,
      search,
      categoryId,
      status,
      isFeatured,
      sortBy,
      sortOrder,
    } = postsPaginatioDto;

    const queryBuilder = this.postRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .leftJoinAndSelect(
        'post.categories',
        'category',
        'category.isActive = :categoryActive',
        { categoryActive: true },
      )
      .leftJoin('post.likes', 'likes')
      .leftJoin('post.comments', 'comments')
      .addSelect('COUNT(DISTINCT likes.id)', 'likesCount')
      .addSelect('COUNT(DISTINCT comments.id)', 'commentsCount')
      .groupBy('post.id')
      .addGroupBy('author.id')
      .addGroupBy('author.email')
      .addGroupBy('author.fullName')
      .addGroupBy('category.id')
      .addGroupBy('category.name')
      .addGroupBy('category.slug')
      .addGroupBy('category.color')
      .where('post.isActive = :isActive', { isActive: true });

    if (status) {
      queryBuilder.andWhere('post.status = :status', { status });
    } else {
      queryBuilder.andWhere('post.status = :status', {
        status: PostStatus.PUBLISHED,
      });
    }

    if (isFeatured !== undefined) {
      queryBuilder.andWhere('post.isFeatured = :isFeatured', { isFeatured });
    }

    if (search) {
      queryBuilder.andWhere(
        '(post.title ILIKE :search OR post.excerpt ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (categoryId) {
      queryBuilder.andWhere('category.id = :categoryId', { categoryId });
    }

    // Sorting
    queryBuilder.orderBy(`post.${sortBy}`, sortOrder);

    const counter = await queryBuilder.getCount();

    // Pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    const entities = await queryBuilder.getMany();

    const transformedEntities = entities.map((post) =>
      this._transformPostToSummary(post),
    );

    return {
      entities: transformedEntities,
      counter,
    };
  }

  async validateExistencePost(id: number): Promise<void> {
    const post = await this.postRepository.findOne({
      where: { id, isActive: true },
    });

    if (!post) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }
  }

  async findPostById(
    id: number,
    options?: { relations?: string[] },
  ): Promise<PostEntity> {
    const post = await this.postRepository.findOne({
      where: { id, isActive: true },
      relations: options?.relations || [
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

    if (!post) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    if (post.comments) {
      post.comments = post.comments.filter((comment) => comment.isActive);
    }

    return post;
  }

  async findPostByIdSummary(id: number): Promise<IPost> {
    const post = await this.findPostById(id);
    return this._transformPostByIdToSummary(post);
  }

  async findCommentsByPostId(
    postId: number,
    commentsPaginationDto: CommentsPaginationDto,
  ): Promise<{ entities: IComment[]; counter: number }> {
    await this.validateExistencePost(postId);

    const { page, limit, sortBy, sortOrder } = commentsPaginationDto;

    const queryBuilder = this.commentRepository
      .createQueryBuilder('comment')
      .leftJoinAndSelect('comment.user', 'user')
      .where('comment.post.id = :postId', { postId })
      .andWhere('comment.isActive = :isActive', { isActive: true });

    // Sorting
    queryBuilder.orderBy(`comment.${sortBy}`, sortOrder);

    const counter = await queryBuilder.getCount();

    // Pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    const entities = await queryBuilder.getMany();

    const transformedEntities = entities.map((comment) =>
      this._transformCommentToSummary(comment),
    );

    return {
      entities: transformedEntities,
      counter,
    };
  }

  async countLikesByPostId(id: number): Promise<number> {
    await this.validateExistencePost(id);

    const likesCount = await this.likeRepository.count({
      where: { post: { id } },
    });

    return likesCount;
  }

  async createPost(
    createPostDto: CreatePostDto,
    user: UserEntity,
  ): Promise<PostEntity> {
    const { categoryIds, ...postData } = createPostDto;

    const baseSlug = generateSlug(postData.title);

    const checkSlugExistence = async (slug: string): Promise<boolean> => {
      const existingPost = await this.postRepository.findOne({
        where: { slug },
      });
      return !!existingPost;
    };

    const uniqueSlug = await generateUniqueSlug(baseSlug, checkSlugExistence);

    let categories: CategoryEntity[] = [];
    if (categoryIds && categoryIds.length > 0) {
      categories = await this.categoryRepository.find({
        where: categoryIds.map((id) => ({ id, isActive: true })),
      });
      if (categories.length !== categoryIds.length) {
        throw new BadRequestException(
          'One or more categories not found or inactive',
        );
      }
    }

    const postToCreate = {
      ...postData,
      slug: uniqueSlug,
      publishedAt: postData.status === PostStatus.PUBLISHED ? new Date() : null,
      author: user, // Asignar el usuario autenticado
    };

    const post = this.postRepository.create({
      ...postToCreate,
      categories,
    });

    await this.postRepository.save(post);

    return this.findPostById(post.id);
  }

  async updatePostById(
    id: number,
    updatePostDto: UpdatePostDto,
  ): Promise<PostEntity> {
    const { categoryIds, ...postData } = updatePostDto;

    const existingPost = await this.findPostById(id);

    if (
      postData.slug &&
      postData.slug.trim() !== '' &&
      postData.slug !== existingPost.slug
    ) {
      const duplicatePost = await this.postRepository
        .createQueryBuilder('post')
        .where('post.slug = :slug', { slug: postData.slug })
        .andWhere('post.id != :id', { id })
        .andWhere('post.isActive = :isActive', { isActive: true })
        .getOne();

      if (duplicatePost) {
        throw new BadRequestException(
          `Post with slug '${postData.slug}' already exists`,
        );
      }
    }

    if (categoryIds !== undefined) {
      if (categoryIds.length > 0) {
        const categories = await this.categoryRepository.find({
          where: categoryIds.map((categoryId) => ({
            id: categoryId,
            isActive: true,
          })),
        });

        if (categories.length !== categoryIds.length) {
          throw new BadRequestException(
            'One or more categories not found or inactive',
          );
        }

        existingPost.categories = categories;
      } else {
        existingPost.categories = [];
      }
    }

    Object.assign(existingPost, postData);

    if (postData.status === PostStatus.PUBLISHED && !existingPost.publishedAt) {
      existingPost.publishedAt = new Date();
    }

    if (postData.status && postData.status !== PostStatus.PUBLISHED) {
      existingPost.publishedAt = null;
    }

    await this.postRepository.save(existingPost);

    return this.findPostById(id);
  }

  async updatePostStatus(
    id: number,
    newStatus: PostStatus,
  ): Promise<PostEntity> {
    const existingPost = await this.findPostById(id);

    const previousStatus = existingPost.status;
    existingPost.status = newStatus;

    if (newStatus === PostStatus.PUBLISHED && !existingPost.publishedAt) {
      existingPost.publishedAt = new Date();
    } else if (
      newStatus !== PostStatus.PUBLISHED &&
      previousStatus === PostStatus.PUBLISHED
    ) {
      existingPost.publishedAt = null;
    }

    await this.postRepository.save(existingPost);

    return this.findPostById(id);
  }

  async removePostById(id: number): Promise<void> {
    const entity = await this.findPostById(id);

    entity.isActive = false;
    await this.postRepository.save(entity);
  }

  // ================================
  // CATEGORIES METHODS
  // ================================

  async findAllCategories(
    categoryPaginationDto: CategoryPaginationDto,
  ): Promise<{ entities: ICategory[]; counter: number }> {
    const { page, limit, name } = categoryPaginationDto;

    const queryBuilder = this.categoryRepository
      .createQueryBuilder('category')
      .addSelect((subQuery) => {
        return subQuery
          .select('COUNT(post.id)')
          .from(PostEntity, 'post')
          .innerJoin('post.categories', 'cat')
          .where('cat.id = category.id')
          .andWhere('post.isActive = :postActive', { postActive: true })
          .andWhere('post.status = :postStatus', {
            postStatus: PostStatus.PUBLISHED,
          });
      }, 'postsCount')
      .where('category.isActive = :isActive', { isActive: true });

    if (name) {
      queryBuilder.andWhere('category.slug LIKE :name', { name: `%${name}%` });
    }

    queryBuilder.orderBy('category.name', 'ASC');

    const counter = await queryBuilder.getCount();

    queryBuilder.skip((page - 1) * limit).take(limit);

    const { entities, raw } = await queryBuilder.getRawAndEntities();

    const transformedEntities = entities.map((category, index) => {
      const rawData = raw[index];
      return this._transformCategoryToDto(
        category,
        Number(rawData.postsCount) || 0,
      );
    });

    return { entities: transformedEntities, counter };
  }

  async findCategoryById(id: number): Promise<CategoryEntity> {
    const category = await this.categoryRepository.findOne({
      where: { id, isActive: true },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  async findPostsByCategoryId(
    categoryId: number,
    categoryPostsPaginationDto: CategoryPostsPaginationDto,
  ): Promise<{ entities: IPostWithoutContent[]; counter: number }> {
    await this.findCategoryById(categoryId);

    const { page, limit, search, sortBy, sortOrder, status, isFeatured } =
      categoryPostsPaginationDto;

    const queryBuilder = this.postRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .leftJoinAndSelect('post.categories', 'category')
      .leftJoin('post.likes', 'likes')
      .leftJoin('post.comments', 'comments')
      .addSelect('COUNT(DISTINCT likes.id)', 'likesCount')
      .addSelect('COUNT(DISTINCT comments.id)', 'commentsCount')
      .groupBy('post.id')
      .addGroupBy('author.id')
      .addGroupBy('author.email')
      .addGroupBy('author.fullName')
      .addGroupBy('author.isActive')
      .addGroupBy('author.roles')
      .addGroupBy('category.id')
      .addGroupBy('category.name')
      .addGroupBy('category.slug')
      .addGroupBy('category.description')
      .addGroupBy('category.color')
      .addGroupBy('category.isActive')
      .addGroupBy('category.createdAt')
      .addGroupBy('category.updatedAt')
      .where('post.isActive = :isActive', { isActive: true })
      .andWhere('category.id = :categoryId', { categoryId });

    if (status) {
      queryBuilder.andWhere('post.status = :status', { status });
    } else {
      queryBuilder.andWhere('post.status = :status', {
        status: PostStatus.PUBLISHED,
      });
    }

    if (isFeatured !== undefined) {
      queryBuilder.andWhere('post.isFeatured = :isFeatured', { isFeatured });
    }

    if (search) {
      queryBuilder.andWhere(
        '(post.title ILIKE :search OR post.excerpt ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Sorting
    queryBuilder.orderBy(`post.${sortBy}`, sortOrder);

    const counter = await queryBuilder.getCount();

    // Pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    const entities = await queryBuilder.getMany();

    // Transformar entidades a DTOs
    const transformedEntities = entities.map((post) =>
      this._transformPostToSummary(post),
    );

    return {
      entities: transformedEntities,
      counter,
    };
  }

  async createCategory(
    createCategoryDto: CreateCategoryDto,
  ): Promise<CategoryEntity> {
    const slug = generateSlug(createCategoryDto.name);

    const existingCategory = await this.categoryRepository.findOne({
      where: { slug },
    });

    if (existingCategory) {
      throw new BadRequestException(
        `Category with slug '${slug}' already exists. Try a different name.`,
      );
    }

    const category = this.categoryRepository.create({
      ...createCategoryDto,
      slug,
    });

    return await this.categoryRepository.save(category);
  }

  async updateCategoryById(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<CategoryEntity> {
    const category = await this.findCategoryById(id);

    if (updateCategoryDto.name) {
      const newSlug = generateSlug(updateCategoryDto.name);

      if (newSlug !== category.slug) {
        const existingCategory = await this.categoryRepository.findOne({
          where: { slug: newSlug },
        });

        if (existingCategory) {
          throw new BadRequestException(
            `Category with slug '${newSlug}' already exists. Try a different name.`,
          );
        }

        category.slug = newSlug;
      }
    }

    Object.assign(category, updateCategoryDto);
    return await this.categoryRepository.save(category);
  }

  async removeCategoryById(id: number): Promise<void> {
    const entity = await this.findCategoryById(id);

    entity.isActive = false;
    await this.categoryRepository.save(entity);
  }

  // ================================
  // COMMENTS METHODS
  // ================================

  async createComment(
    user: UserEntity,
    postId: number,
    createCommentDto: CreateCommentDto,
  ): Promise<IComment> {
    const post = await this.findPostById(postId);

    const comment = this.commentRepository.create({
      content: createCommentDto.content,
      user,
      post,
    });

    const savedComment = await this.commentRepository.save(comment);

    return {
      id: savedComment.id,
      content: savedComment.content,
      createdAt: savedComment.createdAt,
      updatedAt: savedComment.updatedAt,
      user: {
        id: savedComment.user.id,
        email: savedComment.user.email,
        fullName: savedComment.user.fullName,
      },
    };
  }

  async findCommentById(
    id: number,
    options?: { relations?: string[] },
  ): Promise<CommentEntity> {
    const comment = await this.commentRepository.findOne({
      where: { id, isActive: true },
      relations: options?.relations || ['user'],
    });

    if (!comment) {
      throw new NotFoundException(
        `Comment with ID ${id} not found or inactive`,
      );
    }

    return comment;
  }

  async updateComment(
    id: number,
    updateCommentDto: UpdateCommentDto,
    currentUser: UserEntity,
  ): Promise<IComment> {
    const comment = await this.findCommentById(id, { relations: ['user'] });

    // Authorization check: only comment author or admin can update
    const isAuthor = comment.user.id === currentUser.id;
    const isAdmin = currentUser.roles.includes('admin');

    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException(
        'Solo puedes actualizar tus propios comentarios o necesitas privilegios de administrador',
      );
    }

    // validate content
    if (updateCommentDto.content !== undefined) {
      const trimmedContent = updateCommentDto.content.trim();
      if (trimmedContent.length === 0) {
        throw new BadRequestException('Comment content cannot be empty');
      }
      updateCommentDto.content = trimmedContent;
    }

    await this.commentRepository
      .createQueryBuilder()
      .update(CommentEntity)
      .set({
        ...updateCommentDto,
        updatedAt: new Date(),
      })
      .where('id = :id', { id })
      .execute();

    const updatedComment = await this.findCommentById(id);
    return this._transformCommentToSummary(updatedComment);
  }

  async removeComment(id: number): Promise<void> {
    const entity = await this.findCommentById(id);
    entity.isActive = false;
    await this.commentRepository.save(entity);
  }

  // ================================
  // LIKES METHODS
  // ================================

  async createLike(
    userId: string | undefined,
    postId: number,
    createLikeDto: CreateLikeDto,
  ): Promise<LikeEntity> {
    const { ipAddress } = createLikeDto;

    const post = await this.findPostById(postId);

    let existingLike: LikeEntity | null = null;

    if (userId) {
      existingLike = await this.likeRepository.findOne({
        where: { user: { id: userId }, post: { id: postId } },
      });
    } else if (ipAddress) {
      existingLike = await this.likeRepository.findOne({
        where: { ipAddress, post: { id: postId } },
      });
    }

    if (existingLike) {
      const likeType = userId ? 'authenticated user' : 'IP address';
      throw new BadRequestException(
        `Like already exists for this post from this ${likeType}`,
      );
    }

    const likeData = {
      ...createLikeDto,
      post,
      ...(userId && { user: { id: userId } }),
    };

    const like = this.likeRepository.create(likeData);
    return await this.likeRepository.save(like);
  }

  async removeLikeByUserOrIp(
    userId: string | undefined,
    postId: number,
    ipAddress?: string,
  ): Promise<void> {
    let like: LikeEntity | null = null;

    if (userId) {
      like = await this.likeRepository.findOne({
        where: { user: { id: userId }, post: { id: postId } },
      });
    } else if (ipAddress) {
      like = await this.likeRepository.findOne({
        where: { ipAddress, post: { id: postId } },
      });
    }

    if (!like) {
      const likeType = userId ? 'authenticated user' : 'IP address';
      throw new NotFoundException(
        `Like not found for this post from this ${likeType}`,
      );
    }

    await this.likeRepository.delete(like.id);
  }
}
