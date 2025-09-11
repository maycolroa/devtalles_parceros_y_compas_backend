import { CategoryEntity } from '../entities/category.entity';
import { CommentEntity } from '../entities/comment.entity';
import { PostStatus } from '../entities/post-status.enum';

export class PostDetailDto {
  id: number;
  title: string;
  slug: string;
  excerpt?: string; // Cambio de description a excerpt
  content: string; // Contenido HTML completo
  featuredImage?: string; // Cambio de thumbnailUrl a featuredImage
  status: PostStatus; // Cambio de isPublished a status
  isFeatured: boolean; // Nuevo campo
  viewsCount: number; // Cambio de viewCount a viewsCount
  likesCount: number;
  commentsCount: number;
  authorId?: number; // Nuevo campo
  categories: CategoryEntity[];
  comments: CommentEntity[];
  publishedAt?: Date | null; // Nuevo campo
  createdAt: Date;
  updatedAt: Date;
}
