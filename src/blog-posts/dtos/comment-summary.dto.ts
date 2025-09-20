import { UserDto } from './users';

export class CommentSummaryDto {
  id: number;
  content: string;
  user: UserDto;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<CommentSummaryDto>) {
    Object.assign(this, partial);
  }
}
