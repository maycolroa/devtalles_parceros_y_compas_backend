import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  PostEntity,
  CategoryEntity,
  CommentEntity,
  LikeEntity,
} from '../blog-posts/entities';
import { DashboardPostStatsDto } from './dtos';
import { PostStatus } from '../blog-posts/enums';

@Injectable()
export class DashboardService {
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

  async getPostStatistics(): Promise<DashboardPostStatsDto> {
    interface UserPostCount {
      userId: string;
      postCount: string;
    }

    interface PostEngagement {
      id: string;
      title: string;
      commentCount?: string;
      likeCount?: string;
    }

    // Get total posts count
    const totalPosts = await this.postRepository.count({
      where: { isActive: true },
    });

    // Get posts count by status
    const draftCount = await this.postRepository.count({
      where: { status: PostStatus.DRAFT, isActive: true },
    });
    const publishedCount = await this.postRepository.count({
      where: { status: PostStatus.PUBLISHED, isActive: true },
    });

    // Get current date ranges for temporal stats
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfToday.getDate() - startOfToday.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get temporal statistics using QueryBuilder for better date handling
    const todayCount = await this.postRepository
      .createQueryBuilder('post')
      .where('post.createdAt >= :startOfToday', { startOfToday })
      .andWhere('post.isActive = :isActive', { isActive: true })
      .getCount();

    const thisWeekCount = await this.postRepository
      .createQueryBuilder('post')
      .where('post.createdAt >= :startOfWeek', { startOfWeek })
      .andWhere('post.isActive = :isActive', { isActive: true })
      .getCount();

    const thisMonthCount = await this.postRepository
      .createQueryBuilder('post')
      .where('post.createdAt >= :startOfMonth', { startOfMonth })
      .andWhere('post.isActive = :isActive', { isActive: true })
      .getCount();

    // Get top users by post count using QueryBuilder
    const topUsersByPosts = await this.postRepository
      .createQueryBuilder('post')
      .select(['post.authorId as userId', 'COUNT(post.id) as postCount'])
      .where('post.isActive = :isActive', { isActive: true })
      .groupBy('post.authorId')
      .orderBy('postCount', 'DESC')
      .limit(10)
      .getRawMany<UserPostCount>();

    // Get most commented posts
    const mostCommentedPosts = await this.postRepository
      .createQueryBuilder('post')
      .leftJoin('post.comments', 'comment', 'comment.isActive = :isActive', {
        isActive: true,
      })
      .select([
        'post.id as id',
        'post.title as title',
        'COUNT(comment.id) as commentCount',
      ])
      .where('post.isActive = :isActive', { isActive: true })
      .groupBy('post.id, post.title')
      .orderBy('commentCount', 'DESC')
      .limit(5)
      .getRawMany<PostEngagement>();

    // Get most liked posts
    const mostLikedPosts = await this.postRepository
      .createQueryBuilder('post')
      .leftJoin('post.likes', 'like')
      .select([
        'post.id as id',
        'post.title as title',
        'COUNT(like.id) as likeCount',
      ])
      .where('post.isActive = :isActive', { isActive: true })
      .groupBy('post.id, post.title')
      .orderBy('likeCount', 'DESC')
      .limit(5)
      .getRawMany<PostEngagement>();

    // Get total likes count across all posts
    const totalLikesCount = await this.likeRepository.count({
      relations: ['post'],
      where: {
        post: { isActive: true },
      },
    });

    // Get total active comments count across all posts
    const totalCommentsCount = await this.commentRepository.count({
      relations: ['post'],
      where: {
        isActive: true,
        post: { isActive: true },
      },
    });

    return {
      totalPosts,
      postsByStatus: {
        draft: draftCount,
        published: publishedCount,
      },
      postsByUser: topUsersByPosts.map((user) => ({
        userId: Number(user.userId),
        username: `user_${user.userId}`, // TODO: Replace with actual user service call when auth is implemented
        postCount: Number(user.postCount),
      })),
      temporalStats: {
        thisMonth: thisMonthCount,
        thisWeek: thisWeekCount,
        today: todayCount,
      },
      engagementStats: {
        mostCommentedPosts: mostCommentedPosts.map((post) => ({
          id: Number(post.id),
          title: post.title,
          commentCount: Number(post.commentCount || 0),
        })),
        mostLikedPosts: mostLikedPosts.map((post) => ({
          id: Number(post.id),
          title: post.title,
          likeCount: Number(post.likeCount || 0),
        })),
      },
      likesCount: totalLikesCount,
      commentsCount: totalCommentsCount,
    };
  }
}
