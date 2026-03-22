import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PetStatus } from 'generated/prisma/client';
import { ListDto } from 'src/common/dto/list.dto';

export class PetListDto extends ListDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  speciesId?: string;

  @IsOptional()
  @IsString()
  breedId?: string;

  @IsOptional()
  @IsString()
  ageRange?: string; // "0-1", "1-2", "2-3", ">3"

  @IsOptional()
  @IsEnum(PetStatus)
  status?: PetStatus;
}
