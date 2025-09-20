import { IsEnum, IsNotEmpty } from 'class-validator';
import { PostStatus } from '../../enums';

export class UpdatePostStatusDto {
  @IsEnum(PostStatus, {
    message:
      'Status must be one of the valid values: DRAFT, PUBLISHED, ARCHIVED',
  })
  @IsNotEmpty({ message: 'Status is required' })
  status: PostStatus;
}
