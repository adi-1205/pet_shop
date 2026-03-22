import { Pet } from 'generated/prisma/client';
import { ListResponseDto } from 'src/common/dto/list.response';

export class PetListResponse extends ListResponseDto<Pet> {}
