import { IUser } from './user.interface';

export class IComment {
  id: number;
  content: string;
  user: IUser;
  createdAt: Date;
  updatedAt: Date;
}
