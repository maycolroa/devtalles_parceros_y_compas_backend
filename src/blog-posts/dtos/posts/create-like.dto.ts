import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateLikeDto {
  @IsString()
  @IsOptional()
  ipAddress?: string;

  @IsString()
  @IsOptional()
  userAgent?: string;

  @IsBoolean()
  @IsOptional()
  isAnonymous?: boolean = true;
}
