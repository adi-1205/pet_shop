import { IsString, IsOptional, IsInt, IsEnum } from 'class-validator';
import { Gender } from 'generated/prisma/client';

export class UpdatePetDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsInt()
  @IsOptional()
  age?: number;

  @IsEnum(Gender)
  @IsOptional()
  gender?: Gender;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  speciesId?: string;

  @IsString()
  @IsOptional()
  breedId?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;
}
