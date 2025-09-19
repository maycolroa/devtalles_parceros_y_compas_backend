import { PostStatus } from '../../enums';
import { CategoryEntity } from '../../entities';
import { AuthorDto } from '../author.dto';

export class PostSummaryDto {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  featuredImage: string | null;
  status: PostStatus;
  isFeatured: boolean;
  viewsCount: number;
  publishedAt: Date | null;
  categories: CategoryEntity[];
  author: AuthorDto;
  likesCount?: number;
  commentsCount?: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<PostSummaryDto>) {
    Object.assign(this, partial);
  }
}
