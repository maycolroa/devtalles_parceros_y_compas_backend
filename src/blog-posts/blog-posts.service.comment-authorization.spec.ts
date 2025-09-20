import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ForbiddenException } from '@nestjs/common';

import { BlogPostsService } from './blog-posts.service';
import {
  CommentEntity,
  PostEntity,
  CategoryEntity,
  LikeEntity,
} from './entities';
import { UserEntity } from '../user/entities/user.entity';
import { UsersService } from '../user/user.service';
import { UpdateCommentDto } from './dtos/comments';

describe('BlogPostsService - Comment Authorization', () => {
  let service: BlogPostsService;

  // Mock users
  const mockCommentAuthor: UserEntity = {
    id: 'author-uuid-123',
    email: 'author@test.com',
    fullName: 'Comment Author',
    isActive: true,
    roles: ['user'],
  };

  const mockAdminUser: UserEntity = {
    id: 'admin-uuid-456',
    email: 'admin@test.com',
    fullName: 'Admin User',
    isActive: true,
    roles: ['admin'],
  };

  const mockOtherUser: UserEntity = {
    id: 'other-uuid-789',
    email: 'other@test.com',
    fullName: 'Other User',
    isActive: true,
    roles: ['user'],
  };

  // Mock comment
  const mockComment: CommentEntity = {
    id: 1,
    content: 'Original comment content',
    user: mockCommentAuthor,
    isActive: true,
    post: {} as PostEntity,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BlogPostsService,
        {
          provide: getRepositoryToken(PostEntity),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(CategoryEntity),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(CommentEntity),
          useValue: {
            findOne: jest.fn(),
            createQueryBuilder: jest.fn().mockReturnValue({
              update: jest.fn().mockReturnThis(),
              set: jest.fn().mockReturnThis(),
              where: jest.fn().mockReturnThis(),
              execute: jest.fn().mockResolvedValue({}),
            }),
          },
        },
        {
          provide: getRepositoryToken(LikeEntity),
          useClass: Repository,
        },
        {
          provide: UsersService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<BlogPostsService>(BlogPostsService);
  });

  describe('updateComment authorization', () => {
    const updateDto: UpdateCommentDto = {
      content: 'Updated comment content',
    };

    it('should allow comment author to update their own comment', async () => {
      // Setup: Mock findCommentById to return the comment
      jest.spyOn(service, 'findCommentById').mockResolvedValue(mockComment);
      jest.spyOn(service as any, '_transformCommentToSummary').mockReturnValue({
        id: mockComment.id,
        content: updateDto.content,
        user: { id: mockComment.user.id },
        createdAt: mockComment.createdAt,
        updatedAt: new Date(),
      });

      // Act & Assert: Should not throw any exception
      await expect(
        service.updateComment(1, updateDto, mockCommentAuthor),
      ).resolves.toBeDefined();
    });

    it('should allow admin to update any comment', async () => {
      // Setup: Mock findCommentById to return the comment
      jest.spyOn(service, 'findCommentById').mockResolvedValue(mockComment);
      jest.spyOn(service as any, '_transformCommentToSummary').mockReturnValue({
        id: mockComment.id,
        content: updateDto.content,
        user: { id: mockComment.user.id },
        createdAt: mockComment.createdAt,
        updatedAt: new Date(),
      });

      // Act & Assert: Should not throw any exception
      await expect(
        service.updateComment(1, updateDto, mockAdminUser),
      ).resolves.toBeDefined();
    });

    it('should forbid non-author, non-admin users from updating comment', async () => {
      // Setup: Mock findCommentById to return the comment
      jest.spyOn(service, 'findCommentById').mockResolvedValue(mockComment);

      // Act & Assert: Should throw ForbiddenException
      await expect(
        service.updateComment(1, updateDto, mockOtherUser),
      ).rejects.toThrow(ForbiddenException);

      await expect(
        service.updateComment(1, updateDto, mockOtherUser),
      ).rejects.toThrow(
        'Solo puedes actualizar tus propios comentarios o necesitas privilegios de administrador',
      );
    });
  });
});
