import { PostStatus } from '../enums';
import { ICategory } from './category.interface';
import { IUser } from './user.interface';

export interface IPost {
  author: IUser;
  categories: ICategory[];
  commentsCount: number;
  content: string;
  createdAt: Date;
  excerpt: string;
  featuredImage?: string;
  id: number;
  isActive: boolean;
  isFeatured: boolean;
  likesCount: number;
  publishedAt: Date | null;
  slug: string;
  status: PostStatus;
  title: string;
  updatedAt: Date;
  viewsCount: number;
}
