import { Species } from 'generated/prisma/client';
import { ApiResponseDto } from 'src/common/dto/api.response';

export class SpeciesListResponse extends ApiResponseDto<Species[]> {}
