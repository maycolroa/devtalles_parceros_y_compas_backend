import { PostStatus } from '../../enums';
import { UserDto } from '../user.dto';
import { CategoryDto } from '../category.dto';

export class PostSummaryDto {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  status: PostStatus;
  isFeatured: boolean;
  viewsCount: number;
  publishedAt: Date | null;
  categories: CategoryDto[];
  author: UserDto;
  likesCount?: number;
  commentsCount?: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<PostSummaryDto>) {
    Object.assign(this, partial);
  }
}
