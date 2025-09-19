import { IsString, IsUUID } from 'class-validator';

export class UserDto {
  @IsUUID()
  id: string;

  @IsString()
  email: string;

  @IsString()
  fullName: string;

  constructor(partial: Partial<UserDto>) {
    Object.assign(this, partial);
  }
}
