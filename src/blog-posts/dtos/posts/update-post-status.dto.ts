import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PostStatus } from '../../enums';

export class UpdatePostStatusDto {
  @ApiProperty({
    description: 'Nuevo status del post',
    enum: PostStatus,
    enumName: 'PostStatus',
    example: PostStatus.PUBLISHED,
  })
  @IsEnum(PostStatus, {
    message:
      'El status debe ser uno de los valores válidos: DRAFT, PUBLISHED, ARCHIVED',
  })
  @IsNotEmpty({ message: 'El status es requerido' })
  status: PostStatus;
}
