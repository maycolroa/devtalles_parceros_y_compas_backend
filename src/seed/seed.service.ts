import {
  Injectable,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  PostEntity,
  CategoryEntity,
  CommentEntity,
  LikeEntity,
} from '../blog-posts/entities';
import { generateSlug, generateUniqueSlug } from '../common/utils';
import { PostStatus } from '../blog-posts/enums';
import {
  categoriesData,
  postsData,
  commentsData,
  likesData,
} from './data/seed-data';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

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

  async executeSeed(): Promise<string> {
    try {
      this.logger.log('Starting seed process...');

      await this._cleanDatabase();
      await this._seedCategories();
      await this._seedPosts();
      await this._seedComments();
      await this._seedLikes();

      this.logger.log('Seed completed successfully');
      return 'Seed executed successfully';
    } catch (error) {
      this.logger.error('Error during the seed process:', error);
      throw new InternalServerErrorException('Error executing the seed');
    }
  }

  private async _cleanDatabase(): Promise<void> {
    this.logger.log('Cleaning database...');

    // Delete all likes
    const likes = await this.likeRepository.find();
    if (likes.length > 0) {
      await this.likeRepository.remove(likes);
    }

    // Delete all comments
    const comments = await this.commentRepository.find();
    if (comments.length > 0) {
      await this.commentRepository.remove(comments);
    }

    // Delete all posts (this will also remove the many-to-many relationships)
    const posts = await this.postRepository.find();
    if (posts.length > 0) {
      await this.postRepository.remove(posts);
    }

    // Delete all categories
    const categories = await this.categoryRepository.find();
    if (categories.length > 0) {
      await this.categoryRepository.remove(categories);
    }

    this.logger.log('Database cleaned');
  }

  private async _seedCategories(): Promise<void> {
    this.logger.log('Creating categories...');

    for (const categoryData of categoriesData) {
      const baseSlug = generateSlug(categoryData.name);

      const checkSlugExistence = async (slug: string): Promise<boolean> => {
        const existingCategory = await this.categoryRepository.findOne({
          where: { slug },
        });
        return !!existingCategory;
      };

      const uniqueSlug = await generateUniqueSlug(baseSlug, checkSlugExistence);

      const category = this.categoryRepository.create({
        ...categoryData,
        slug: uniqueSlug,
      });

      await this.categoryRepository.save(category);
    }

    this.logger.log(`${categoriesData.length} categories created`);
  }

  private async _seedPosts(): Promise<void> {
    this.logger.log('Creating posts...');

    const categories = await this.categoryRepository.find();

    for (const postData of postsData) {
      const { categoryIds, ...postInfo } = postData;

      const baseSlug = generateSlug(postInfo.title);

      const checkSlugExistence = async (slug: string): Promise<boolean> => {
        const existingPost = await this.postRepository.findOne({
          where: { slug },
        });
        return !!existingPost;
      };

      const uniqueSlug = await generateUniqueSlug(baseSlug, checkSlugExistence);

      // Get the corresponding categories
      const postCategories = categories.filter((category) =>
        categoryIds.includes(category.id),
      );

      const post = this.postRepository.create({
        ...postInfo,
        slug: uniqueSlug,
        publishedAt:
          postInfo.status === PostStatus.PUBLISHED ? new Date() : null,
        categories: postCategories,
      });

      await this.postRepository.save(post);
    }

    this.logger.log(`${postsData.length} posts created`);
  }

  private async _seedComments(): Promise<void> {
    this.logger.log('Creating comments...');

    const posts = await this.postRepository.find();

    for (const commentData of commentsData) {
      const post = posts.find((p) => p.id === commentData.postId);

      if (post) {
        const comment = this.commentRepository.create({
          ...commentData,
          post,
        });

        await this.commentRepository.save(comment);
      }
    }

    this.logger.log(`${commentsData.length} comments created`);
  }

  private async _seedLikes(): Promise<void> {
    this.logger.log('Creating likes...');

    const posts = await this.postRepository.find();

    for (const likeData of likesData) {
      const post = posts.find((p) => p.id === likeData.postId);

      if (post) {
        const like = this.likeRepository.create({
          ...likeData,
          post,
        });

        await this.likeRepository.save(like);
      }
    }

    this.logger.log(`${likesData.length} likes created`);
  }

  async cleanAllData(): Promise<string> {
    try {
      this.logger.log('Cleaning entire database...');
      await this._cleanDatabase();
      this.logger.log('Database cleaned completely');
      return 'Database cleaned successfully';
    } catch (error) {
      this.logger.error('Error cleaning database:', error);
      throw new InternalServerErrorException('Error cleaning database');
    }
  }
}
