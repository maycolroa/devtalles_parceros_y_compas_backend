import { CategoryEntity } from '../entities/category.entity';
import { PostStatus } from '../entities/post-status.enum';

export class PostSummaryDto {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  featuredImage?: string;
  status: PostStatus;
  isFeatured: boolean;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  authorId?: number;
  categories: CategoryEntity[];
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
