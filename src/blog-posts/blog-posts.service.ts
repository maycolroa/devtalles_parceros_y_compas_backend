import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  PostEntity,
  CategoryEntity,
  CommentEntity,
  LikeEntity,
  PostStatus,
} from './entities';
import { generateSlug, generateUniqueSlug } from '../common/utils';
import {
  CreatePostDto,
  UpdatePostDto,
  CreateCommentDto,
  UpdateCommentDto,
  CreateLikeDto,
  PostsPaginatioDto,
  PostSummaryDto,
} from './dtos';
import {
  CategoryPaginationDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dtos/categories';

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
  ) {}

  // ================================
  // POSTS METHODS
  // ================================

  async findAllPosts(
    postsPaginatioDto: PostsPaginatioDto,
  ): Promise<{ entities: PostSummaryDto[]; counter: number }> {
    const {
      page,
      limit,
      search,
      categoryId,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      status,
      isFeatured,
      authorId,
    } = postsPaginatioDto;

    const queryBuilder = this.postRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.categories', 'category')
      .leftJoin('post.likes', 'likes')
      .leftJoin('post.comments', 'comments')
      .addSelect('COUNT(DISTINCT likes.id)', 'likesCount')
      .addSelect('COUNT(DISTINCT comments.id)', 'commentsCount')
      .groupBy('post.id')
      .addGroupBy('category.id')
      .where('post.isActive = :isActive', { isActive: true });

    if (status) {
      queryBuilder.andWhere('post.status = :status', { status });
    } else {
      // By default only show published posts
      queryBuilder.andWhere('post.status = :status', {
        status: PostStatus.PUBLISHED,
      });
    }

    if (isFeatured !== undefined) {
      queryBuilder.andWhere('post.isFeatured = :isFeatured', { isFeatured });
    }

    if (authorId) {
      queryBuilder.andWhere('post.authorId = :authorId', { authorId });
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

    return {
      entities: entities.map((post) => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        featuredImage: post.featuredImage,
        status: post.status,
        isFeatured: post.isFeatured,
        viewsCount: post.viewsCount,
        likesCount: post.likesCount,
        commentsCount: post.commentsCount,
        authorId: post.authorId,
        categories: post.categories,
        publishedAt: post.publishedAt,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      })),
      counter,
    };
  }

  async findPostById(id: number): Promise<PostEntity> {
    const post = await this.postRepository.findOne({
      where: { id, isActive: true },
      relations: ['categories', 'comments', 'likes'],
      order: {
        comments: { createdAt: 'DESC' },
      },
    });

    if (!post) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    // Filter out inactive comments
    if (post.comments) {
      post.comments = post.comments.filter((comment) => comment.isActive);
    }

    return post;
  }

  async createPost(createPostDto: CreatePostDto): Promise<PostEntity> {
    const { categoryIds, ...postData } = createPostDto;

    // Automatically generate slug from title
    const baseSlug = generateSlug(postData.title);

    // Function to check if the slug exists
    const checkSlugExistence = async (slug: string): Promise<boolean> => {
      const existingPost = await this.postRepository.findOne({
        where: { slug },
      });
      return !!existingPost;
    };

    // Generate unique slug
    const uniqueSlug = await generateUniqueSlug(baseSlug, checkSlugExistence);

    // Check that the categories exist and are active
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

    // If the status is PUBLISHED, set publishedAt automatically
    const postToCreate = {
      ...postData,
      slug: uniqueSlug,
      publishedAt: postData.status === PostStatus.PUBLISHED ? new Date() : null,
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

    // Get the existing post with its current categories
    const existingPost = await this.findPostById(id);

    // Check for unique slug if updating
    if (postData.slug && postData.slug !== existingPost.slug) {
      const duplicatePost = await this.postRepository.findOne({
        where: { slug: postData.slug },
      });

      if (duplicatePost) {
        throw new BadRequestException(
          `Post with slug '${postData.slug}' already exists`,
        );
      }
    }

    // Handle categories replacement if categoryIds is provided
    if (categoryIds !== undefined) {
      if (categoryIds.length > 0) {
        // Validate that all categories exist and are active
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

        // Replace all existing categories with the new ones
        existingPost.categories = categories;
      } else {
        // If empty array is sent, remove all categories
        existingPost.categories = [];
      }
    }
    // If categoryIds is undefined, keep existing categories unchanged

    // Update post fields
    Object.assign(existingPost, postData);

    // If changing status to PUBLISHED and it didn't have publishedAt, set it
    if (postData.status === PostStatus.PUBLISHED && !existingPost.publishedAt) {
      existingPost.publishedAt = new Date();
    }

    // If changing from PUBLISHED to another status, clear publishedAt
    if (postData.status && postData.status !== PostStatus.PUBLISHED) {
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
  ): Promise<{ entities: CategoryEntity[]; counter: number }> {
    const { page, limit, name, color } = categoryPaginationDto;

    const queryBuilder = this.categoryRepository
      .createQueryBuilder('category')
      .where('category.isActive = :isActive', { isActive: true });

    if (name) {
      queryBuilder.andWhere('category.slug LIKE :name', { name: `%${name}%` });
    }

    if (color) {
      queryBuilder.andWhere('category.color = :color', { color });
    }

    // Sorting
    queryBuilder.orderBy('category.name', 'ASC');

    const counter = await queryBuilder.getCount();

    // Pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    const entities = await queryBuilder.getMany();
    return { entities, counter };
  }

  async findCategoryById(id: number): Promise<CategoryEntity> {
    const category = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.posts', 'post')
      .where('category.id = :id', { id })
      .andWhere('category.isActive = :isActive', { isActive: true })
      .getOne();

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    // Remove categories from each post to avoid circular references
    if (category.posts) {
      category.posts = category.posts.map((post) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { categories, ...postWithoutCategories } = post;
        return postWithoutCategories as PostEntity;
      });
    }

    return category;
  }

  async createCategory(
    createCategoryDto: CreateCategoryDto,
  ): Promise<CategoryEntity> {
    const slug = generateSlug(createCategoryDto.name);

    // Check that the slug is not duplicated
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

      // Only check for unique slug if it's different from the current one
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
    createCommentDto: CreateCommentDto,
  ): Promise<CommentEntity> {
    const { postId, ...commentData } = createCommentDto;

    const post = await this.postRepository.findOne({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException(`Post with ID ${postId} not found`);
    }

    const comment = this.commentRepository.create({
      ...commentData,
      post,
    });

    return await this.commentRepository.save(comment);
  }

  async updateComment(
    id: number,
    updateCommentDto: UpdateCommentDto,
  ): Promise<CommentEntity> {
    const comment = await this.commentRepository.findOne({ where: { id } });

    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    Object.assign(comment, updateCommentDto);
    return await this.commentRepository.save(comment);
  }

  async removeComment(id: number): Promise<void> {
    const result = await this.commentRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }
  }

  // ================================
  // LIKES METHODS
  // ================================

  async createLike(createLikeDto: CreateLikeDto): Promise<LikeEntity> {
    const { postId, ...likeData } = createLikeDto;

    const post = await this.postRepository.findOne({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException(`Post with ID ${postId} not found`);
    }

    // Check if a like from the same user/IP already exists
    const existingLike = await this.likeRepository.findOne({
      where: [
        { user: likeData.user, post: { id: postId } },
        { ipAddress: likeData.ipAddress, post: { id: postId } },
      ],
    });

    if (existingLike) {
      throw new BadRequestException('Like already exists for this post');
    }

    const like = this.likeRepository.create({
      ...likeData,
      post,
    });

    return await this.likeRepository.save(like);
  }

  async removeLike(id: number): Promise<void> {
    const result = await this.likeRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Like with ID ${id} not found`);
    }
  }

  async removeLikeByUserOrIp(
    postId: number,
    user?: string,
    ipAddress?: string,
  ): Promise<void> {
    if (!user && !ipAddress) {
      throw new BadRequestException(
        'Either user or ipAddress must be provided',
      );
    }

    let like: LikeEntity | null = null;

    if (user) {
      like = await this.likeRepository.findOne({
        where: { user, post: { id: postId } },
      });
    }

    if (!like && ipAddress) {
      like = await this.likeRepository.findOne({
        where: { ipAddress, post: { id: postId } },
      });
    }

    if (!like) {
      throw new NotFoundException('Like not found');
    }

    await this.likeRepository.delete(like.id);
  }
}
