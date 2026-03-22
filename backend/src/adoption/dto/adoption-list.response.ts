import { Adoption } from 'generated/prisma/client';
import { ListResponseDto } from 'src/common/dto/list.response';

export class AdoptionListResponse extends ListResponseDto<Adoption> {}
