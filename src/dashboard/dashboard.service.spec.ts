import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { DashboardService } from './dashboard.service';
import {
  PostEntity,
  CategoryEntity,
  CommentEntity,
  LikeEntity,
} from '../blog-posts/entities';

describe('DashboardService', () => {
  let service: DashboardService;
  let postRepository: Repository<PostEntity>;

  const mockQueryBuilder = {
    select: jest.fn().mockReturnThis(),
    leftJoin: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    getRawMany: jest.fn(),
    getCount: jest.fn(),
  };

  const mockRepository = {
    count: jest.fn(),
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: getRepositoryToken(PostEntity),
          useValue: mockRepository,
        },
        {
          provide: getRepositoryToken(CategoryEntity),
          useValue: mockRepository,
        },
        {
          provide: getRepositoryToken(CommentEntity),
          useValue: mockRepository,
        },
        {
          provide: getRepositoryToken(LikeEntity),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
    postRepository = module.get<Repository<PostEntity>>(
      getRepositoryToken(PostEntity),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getPostStatistics', () => {
    it('should return comprehensive admin statistics', async () => {
      // Mock basic counts
      mockRepository.count
        .mockResolvedValueOnce(150) // totalPosts
        .mockResolvedValueOnce(25) // draft count
        .mockResolvedValueOnce(125); // published count

      // Mock temporal counts
      mockQueryBuilder.getCount
        .mockResolvedValueOnce(3) // today
        .mockResolvedValueOnce(12) // this week
        .mockResolvedValueOnce(45); // this month

      // Mock top users by posts
      mockQueryBuilder.getRawMany
        .mockResolvedValueOnce([
          { userId: '1', postCount: '15' },
          { userId: '2', postCount: '12' },
        ])
        .mockResolvedValueOnce([
          // most commented posts
          { id: '1', title: 'Popular Post', commentCount: '25' },
          { id: '2', title: 'Another Post', commentCount: '20' },
        ])
        .mockResolvedValueOnce([
          // most liked posts
          { id: '1', title: 'Viral Post', likeCount: '150' },
          { id: '3', title: 'Trending Post', likeCount: '100' },
        ]);

      const result = await service.getPostStatistics();

      expect(result).toBeDefined();
      expect(result.totalPosts).toBe(150);
      expect(result.postsByStatus).toEqual({
        draft: 25,
        published: 125,
      });
      expect(result.postsByUser).toHaveLength(2);
      expect(result.postsByUser[0]).toEqual({
        userId: 1,
        username: 'user_1',
        postCount: 15,
      });
      expect(result.temporalStats).toEqual({
        thisMonth: 45,
        thisWeek: 12,
        today: 3,
      });
      expect(result.engagementStats.mostCommentedPosts).toHaveLength(2);
      expect(result.engagementStats.mostLikedPosts).toHaveLength(2);

      // Verify repository methods were called correctly
      expect(postRepository.count).toHaveBeenCalledTimes(3);
      expect(postRepository.createQueryBuilder).toHaveBeenCalledTimes(6);
    });

    it('should handle empty data gracefully', async () => {
      // Mock empty results
      mockRepository.count.mockResolvedValue(0);
      mockQueryBuilder.getCount.mockResolvedValue(0);
      mockQueryBuilder.getRawMany.mockResolvedValue([]);

      const result = await service.getPostStatistics();

      expect(result).toBeDefined();
      expect(result.totalPosts).toBe(0);
      expect(result.postsByStatus).toEqual({
        draft: 0,
        published: 0,
      });
      expect(result.postsByUser).toHaveLength(0);
      expect(result.temporalStats).toEqual({
        thisMonth: 0,
        thisWeek: 0,
        today: 0,
      });
      expect(result.engagementStats.mostCommentedPosts).toHaveLength(0);
      expect(result.engagementStats.mostLikedPosts).toHaveLength(0);
    });
  });
});
