import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

import { PostEntity } from './post.entity';

@Entity('categories')
export class CategoryEntity {
  @ApiProperty({
    description: 'Unique category identifier',
    example: 1,
  })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    description: 'Category name (unique)',
    example: 'Web Development',
  })
  @Column({ length: 100, unique: true })
  name: string;

  @ApiProperty({
    description: 'URL-friendly category slug (unique)',
    example: 'web-development',
  })
  @Column({ length: 150, unique: true })
  slug: string;

  @ApiProperty({
    description: 'Category description',
    example: 'Articles about web development, frameworks, and best practices',
    nullable: true,
  })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({
    description: 'Category color in hex format',
    example: '#FF5733',
    nullable: true,
  })
  @Column({ nullable: true })
  color: string;

  @ApiProperty({
    description: 'Category active status',
    example: true,
    default: true,
  })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({
    description: 'Posts associated with this category',
    type: () => [PostEntity],
  })
  @ManyToMany(() => PostEntity, (post) => post.categories)
  posts: PostEntity[];

  @ApiProperty({
    description: 'Category creation timestamp',
    example: '2024-01-15T10:30:00.000Z',
  })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({
    description: 'Category last update timestamp',
    example: '2024-01-15T15:45:00.000Z',
  })
  @UpdateDateColumn()
  updatedAt: Date;
}
