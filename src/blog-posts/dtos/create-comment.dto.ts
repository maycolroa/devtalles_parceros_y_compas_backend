import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  content: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  user: string; // ID del usuario - temporal hasta implementar JWT
}
