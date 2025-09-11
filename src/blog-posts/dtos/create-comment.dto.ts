import { IsString, IsNumber, MaxLength, MinLength } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCommentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  content: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  user: string; // Nombre del usuario que comenta

  @IsNumber()
  @Type(() => Number)
  postId: number;
}
