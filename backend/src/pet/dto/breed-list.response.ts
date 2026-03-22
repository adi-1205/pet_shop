import { Breed } from 'generated/prisma/client';
import { ApiResponseDto } from 'src/common/dto/api.response';

export class BreedListResponse extends ApiResponseDto<Breed[]> {}
