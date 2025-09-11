import { CategoryEntity } from '../entities/category.entity';
import { CommentEntity } from '../entities/comment.entity';
import { PostStatus } from '../entities/post-status.enum';

export class PostDetailDto {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  featuredImage?: string;
  status: PostStatus;
  isFeatured: boolean;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  authorId?: number;
  categories: CategoryEntity[];
  comments: CommentEntity[];
  isActive: boolean;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
