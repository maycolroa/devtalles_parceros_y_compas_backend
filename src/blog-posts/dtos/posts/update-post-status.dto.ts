import { IsEnum, IsNotEmpty } from 'class-validator';
import { PostStatus } from '../../enums';

export class UpdatePostStatusDto {
  @IsEnum(PostStatus, {
    message:
      'El status debe ser uno de los valores válidos: DRAFT, PUBLISHED, ARCHIVED',
  })
  @IsNotEmpty({ message: 'El status es requerido' })
  status: PostStatus;
}
