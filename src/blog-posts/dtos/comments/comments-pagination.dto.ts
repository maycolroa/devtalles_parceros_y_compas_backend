import { IsIn, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dtos';

export class CommentsPaginationDto extends PaginationDto {
  @IsString()
  @IsIn(['createdAt', 'updatedAt'])
  @IsOptional()
  sortBy: string = 'createdAt';

  @IsString()
  @IsIn(['ASC', 'DESC'])
  @IsOptional()
  sortOrder: 'ASC' | 'DESC' = 'DESC';
}
