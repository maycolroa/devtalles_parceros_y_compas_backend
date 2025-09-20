import { PostStatus } from '../enums';
import { ICategory } from './category.interface';
import { IUser } from './user.interface';

export class IPostWithoutContent {
  author: IUser;
  categories: ICategory[];
  commentsCount?: number;
  createdAt: Date;
  excerpt: string;
  id: number;
  isFeatured: boolean;
  likesCount?: number;
  publishedAt: Date | null;
  slug: string;
  status: PostStatus;
  title: string;
  updatedAt: Date;
  viewsCount: number;
}
