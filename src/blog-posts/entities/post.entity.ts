import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  JoinTable,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { CategoryEntity } from './category.entity';
import { LikeEntity } from './like.entity';
import { CommentEntity } from './comment.entity';
import { PostStatus } from '../enums';
import { UserEntity } from '../../user/entities/user.entity';
@Entity('posts')
export class PostEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  title: string;

  @Column({ length: 500, unique: true })
  slug: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'text', nullable: true })
  excerpt: string;

  @Column({ length: 500, nullable: true })
  featuredImage: string;

  @Column({
    type: 'enum',
    enum: PostStatus,
    default: PostStatus.DRAFT,
  })
  status: PostStatus;

  @Column({ default: false })
  isFeatured: boolean;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  viewsCount: number;

  @ManyToOne(() => UserEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'authorId' })
  author: UserEntity;

  @Column({ type: 'timestamp', nullable: true })
  publishedAt: Date | null;

  @ManyToMany(() => CategoryEntity, (category) => category.posts, {
    eager: true,
  })
  @JoinTable({
    name: 'post_categories',
    joinColumn: { name: 'postId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'categoryId', referencedColumnName: 'id' },
  })
  categories: CategoryEntity[];

  @OneToMany(() => CommentEntity, (comment) => comment.post)
  comments: CommentEntity[];

  @OneToMany(() => LikeEntity, (like) => like.post)
  likes: LikeEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // [PEND] verificar que esto comentado no rompa nada
  // get likesCount(): number {
  //   return this.likes?.length || 0;
  // }

  // get commentsCount(): number {
  //   return this.comments?.length || 0;
  // }

  // get isPublished(): boolean {
  //   return this.status === PostStatus.PUBLISHED;
  // }
}
