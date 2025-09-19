import {
  Injectable,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import {
  PostEntity,
  CategoryEntity,
  CommentEntity,
  LikeEntity,
} from '../blog-posts/entities';
import { UserEntity } from '../user/entities/user.entity';
import { generateSlug, generateUniqueSlug } from '../common/utils';
import { PostStatus } from '../blog-posts/enums';
import {
  usersData,
  categoriesData,
  postsData,
  commentsData,
  likesData,
} from './data/seed-data';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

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
      const users = await this._seedUsers();
      await this._seedCategories();
      const posts = await this._seedPosts(users);
      await this._seedComments(posts);
      await this._seedLikes(posts);

      this.logger.log('Seed completed successfully');
      return 'Seed executed successfully';
    } catch (error) {
      this.logger.error('Error during the seed process:', error);
      throw new InternalServerErrorException('Error executing the seed');
    }
  }

  private async _cleanDatabase(): Promise<void> {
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

    // Delete all posts
    const posts = await this.postRepository.find();
    if (posts.length > 0) {
      await this.postRepository.remove(posts);
    }

    // Delete all categories
    const categories = await this.categoryRepository.find();
    if (categories.length > 0) {
      await this.categoryRepository.remove(categories);
    }

    // Delete all users
    const users = await this.userRepository.find();
    if (users.length > 0) {
      await this.userRepository.remove(users);
    }
  }

  private async _seedUsers(): Promise<UserEntity[]> {
    const users: UserEntity[] = [];

    for (const userData of usersData) {
      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync(userData.password, 10),
      });
      users.push(await this.userRepository.save(user));
    }

    this.logger.log(`${usersData.length} users created`);

    return users;
  }

  private async _seedCategories(): Promise<void> {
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

  private async _seedPosts(users: UserEntity[]): Promise<PostEntity[]> {
    const categories = await this.categoryRepository.find();
    const createdPosts: PostEntity[] = [];

    for (const postData of postsData) {
      const randomUserIndex = Math.floor(Math.random() * users.length);
      const author = users[randomUserIndex];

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
        author: author,
      });

      const savedPost = await this.postRepository.save(post);
      createdPosts.push(savedPost);
    }

    this.logger.log(`${postsData.length} posts created`);
    return createdPosts;
  }

  private async _seedComments(posts: PostEntity[]): Promise<void> {
    // Obtener todos los usuarios para asignar a los comentarios
    const users = await this.userRepository.find({ take: 10 });

    if (users.length === 0) {
      this.logger.warn('No users found for seeding comments');
      return;
    }

    for (const commentData of commentsData) {
      const randomPostIndex = Math.floor(Math.random() * posts.length);
      const post = posts[randomPostIndex];

      // Seleccionar un usuario aleatorio
      const randomUserIndex = Math.floor(Math.random() * users.length);
      const user = users[randomUserIndex];

      const comment = this.commentRepository.create({
        user: user,
        content: commentData.content,
        post,
      });

      await this.commentRepository.save(comment);
    }

    this.logger.log(`${commentsData.length} comments created`);
  }

  private async _seedLikes(posts: PostEntity[]): Promise<void> {
    const usedCombinations = new Set<string>();
    const users = await this.userRepository.find();

    for (const likeData of likesData) {
      let attempts = 0;
      let randomPostIndex: number;
      let post: PostEntity;
      let combinationKey: string;
      let user: UserEntity | null = null;

      // Si es un like de usuario registrado, buscar el usuario por email
      if (likeData.userEmail) {
        user = users.find((u) => u.email === likeData.userEmail) || null;
        if (!user) {
          this.logger.warn(
            `User with email ${likeData.userEmail} not found, skipping like`,
          );
          continue;
        }
      }

      do {
        randomPostIndex = Math.floor(Math.random() * posts.length);
        post = posts[randomPostIndex];

        // Crear clave única dependiendo del tipo de like
        if (user) {
          combinationKey = `${user.id}-${post.id}`;
        } else {
          combinationKey = `${likeData.ipAddress}-${post.id}`;
        }

        attempts++;

        if (attempts > 10) {
          const identifier = user
            ? `user ${user.email}`
            : `IP ${likeData.ipAddress}`;
          this.logger.warn(
            `Skipping like for ${identifier} due to duplicate constraints`,
          );
          break;
        }
      } while (usedCombinations.has(combinationKey));

      if (attempts <= 10) {
        usedCombinations.add(combinationKey);

        const likeCreateData: Partial<LikeEntity> = {
          post,
          isAnonymous: !user,
        };

        if (user) {
          likeCreateData.user = user;
        } else {
          likeCreateData.ipAddress = likeData.ipAddress;
        }

        const like = this.likeRepository.create(likeCreateData);
        await this.likeRepository.save(like);
      }
    }
    this.logger.log(`${likesData.length} likes created`);
  }

  async cleanAllData(): Promise<string> {
    try {
      await this._cleanDatabase();
      this.logger.log('Database cleaned completely');
      return 'Database cleaned successfully';
    } catch (error) {
      this.logger.error('Error cleaning database:', error);
      throw new InternalServerErrorException('Error cleaning database');
    }
  }
}
