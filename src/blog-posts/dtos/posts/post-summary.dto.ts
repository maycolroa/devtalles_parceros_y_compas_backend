import { PostStatus } from '../../enums';
import { CategoryEntity } from '../../entities';
import { UserDto } from '../user.dto';

export class PostSummaryDto {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  status: PostStatus;
  isFeatured: boolean;
  viewsCount: number;
  publishedAt: Date | null;
  categories: CategoryEntity[];
  author: UserDto;
  likesCount?: number;
  commentsCount?: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<PostSummaryDto>) {
    Object.assign(this, partial);
  }
}
