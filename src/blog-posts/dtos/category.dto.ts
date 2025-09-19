import { IsString, IsNumber } from 'class-validator';

export class CategoryDto {
  @IsNumber()
  id: number;

  @IsString()
  name: string;

  @IsString()
  slug: string;

  @IsString()
  color: string;

  constructor(partial: Partial<CategoryDto>) {
    Object.assign(this, partial);
  }
}
