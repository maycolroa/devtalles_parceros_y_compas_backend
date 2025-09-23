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
import { ApiProperty } from '@nestjs/swagger';

import { PostEntity } from './post.entity';
import { UserEntity } from '../../user/entities/user.entity';

@Entity('likes')
@Unique('UQ_USER_POST', ['user', 'post'])
@Unique('UQ_IP_POST', ['ipAddress', 'post'])
@Index(['post', 'createdAt'])
export class LikeEntity {
  @ApiProperty({
    description: 'Unique like identifier',
    example: 1,
  })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    description: 'User who liked the post (null for anonymous likes)',
    type: () => UserEntity,
    nullable: true,
  })
  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @ApiProperty({
    description: 'IP address of the user (for anonymous likes)',
    example: '192.168.1.1',
    nullable: true,
  })
  @Column({ nullable: true })
  ipAddress: string;

  @ApiProperty({
    description: 'Browser user agent string',
    example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    nullable: true,
  })
  @Column({ nullable: true })
  userAgent: string;

  @ApiProperty({
    description: 'Whether the like is from an anonymous user',
    example: false,
    default: false,
  })
  @Column({ default: false })
  isAnonymous: boolean;

  @ApiProperty({
    description: 'Post that was liked',
    type: () => PostEntity,
  })
  @ManyToOne(() => PostEntity, (post) => post.likes)
  post: PostEntity;

  @ApiProperty({
    description: 'Like creation timestamp',
    example: '2024-01-15T10:30:00.000Z',
  })
  @CreateDateColumn()
  createdAt: Date;
}
