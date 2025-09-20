import { PostStatus } from '../../enums';
import { CategoryDto } from '../categories';
import { UserDto } from '../users';
import { CommentSummaryDto } from '../comment-summary.dto';

export class PostByIdSummaryDto {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  status: PostStatus;
  isFeatured: boolean;
  isActive: boolean;
  viewsCount: number;
  author: UserDto;
  publishedAt: Date | null;
  categories: CategoryDto[];
  comments: CommentSummaryDto[];
  commentsCount: number;
  likesCount: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<PostByIdSummaryDto>) {
    Object.assign(this, partial);
  }
}
