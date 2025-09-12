import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  Unique,
  Index,
} from 'typeorm';

import { PostEntity } from './post.entity';

@Entity('likes')
@Unique(['user', 'post'])
@Unique(['ipAddress', 'post'])
@Index(['post', 'createdAt'])
export class LikeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100, nullable: true })
  user: string;

  @Column({ nullable: true })
  ipAddress: string;

  @Column({ nullable: true })
  userAgent: string;

  @Column({ default: false })
  isAnonymous: boolean;

  @ManyToOne(() => PostEntity, (post) => post.likes)
  post: PostEntity;

  @CreateDateColumn()
  createdAt: Date;
}
