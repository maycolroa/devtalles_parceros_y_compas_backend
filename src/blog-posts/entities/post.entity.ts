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
import { ApiProperty } from '@nestjs/swagger';

import { CategoryEntity } from './category.entity';
import { LikeEntity } from './like.entity';
import { CommentEntity } from './comment.entity';
import { PostStatus } from '../enums';
import { UserEntity } from '../../user/entities/user.entity';

@Entity('posts')
export class PostEntity {
  @ApiProperty({
    description: 'Unique post identifier',
    example: 1,
  })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    description: 'Post title',
    example: 'Getting Started with NestJS: A Complete Guide',
  })
  @Column({ length: 255 })
  title: string;

  @ApiProperty({
    description: 'URL-friendly post slug (unique)',
    example: 'getting-started-with-nestjs-complete-guide',
  })
  @Column({ length: 500, unique: true })
  slug: string;

  @ApiProperty({
    description: 'Post content in HTML or markdown format',
    example: '<p>This is the main content of the blog post...</p>',
  })
  @Column({ type: 'text' })
  content: string;

  @ApiProperty({
    description: 'Short excerpt or summary of the post',
    example: 'Learn how to build scalable APIs with NestJS framework.',
    nullable: true,
  })
  @Column({ type: 'text', nullable: true })
  excerpt: string;

  @ApiProperty({
    description: 'URL of the featured image',
    example: 'https://example.com/images/nestjs-guide.jpg',
    nullable: true,
  })
  @Column({ length: 500, nullable: true })
  featuredImage: string;

  @ApiProperty({
    description: 'Post publication status',
    enum: PostStatus,
    example: PostStatus.PUBLISHED,
  })
  @Column({
    type: 'enum',
    enum: PostStatus,
    default: PostStatus.DRAFT,
  })
  status: PostStatus;

  @ApiProperty({
    description: 'Whether the post is featured',
    example: false,
    default: false,
  })
  @Column({ default: false })
  isFeatured: boolean;

  @ApiProperty({
    description: 'Post active status',
    example: true,
    default: true,
  })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({
    description: 'Number of times the post has been viewed',
    example: 1250,
    default: 0,
  })
  @Column({ default: 0 })
  viewsCount: number;

  @ApiProperty({
    description: 'Author of the post',
    type: () => UserEntity,
    nullable: true,
  })
  @ManyToOne(() => UserEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'authorId' })
  author: UserEntity;

  @ApiProperty({
    description: 'Post publication date and time',
    example: '2024-01-15T10:30:00.000Z',
    nullable: true,
  })
  @Column({ type: 'timestamp', nullable: true })
  publishedAt: Date | null;

  @ApiProperty({
    description: 'Categories associated with this post',
    type: () => [CategoryEntity],
  })
  @ManyToMany(() => CategoryEntity, (category) => category.posts, {
    eager: true,
  })
  @JoinTable({
    name: 'post_categories',
    joinColumn: { name: 'postId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'categoryId', referencedColumnName: 'id' },
  })
  categories: CategoryEntity[];

  @ApiProperty({
    description: 'Comments on this post',
    type: () => [CommentEntity],
  })
  @OneToMany(() => CommentEntity, (comment) => comment.post)
  comments: CommentEntity[];

  @ApiProperty({
    description: 'Likes on this post',
    type: () => [LikeEntity],
  })
  @OneToMany(() => LikeEntity, (like) => like.post)
  likes: LikeEntity[];

  @ApiProperty({
    description: 'Post creation timestamp',
    example: '2024-01-15T10:30:00.000Z',
  })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({
    description: 'Post last update timestamp',
    example: '2024-01-15T15:45:00.000Z',
  })
  @UpdateDateColumn()
  updatedAt: Date;
}
