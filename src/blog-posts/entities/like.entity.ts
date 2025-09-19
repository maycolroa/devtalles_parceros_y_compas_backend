import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  Unique,
  Index,
  JoinColumn,
} from 'typeorm';

import { PostEntity } from './post.entity';
import { UserEntity } from '../../user/entities/user.entity';

@Entity('likes')
@Unique('UQ_USER_POST', ['user', 'post'])
@Unique('UQ_IP_POST', ['ipAddress', 'post'])
@Index(['post', 'createdAt'])
export class LikeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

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
