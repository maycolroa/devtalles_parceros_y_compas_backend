import { IsString, IsUUID } from 'class-validator';

export class AuthorDto {
  @IsUUID()
  id: string;

  @IsString()
  email: string;

  @IsString()
  fullName: string;

  constructor(partial: Partial<AuthorDto>) {
    Object.assign(this, partial);
  }
}
