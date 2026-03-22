import { Pet } from 'generated/prisma/client';
import { ApiResponseDto } from 'src/common/dto/api.response';

export class PetResponse extends ApiResponseDto<Pet> {}
