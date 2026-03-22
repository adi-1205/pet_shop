import { AdoptionRequest } from 'generated/prisma/client';
import { ListResponseDto } from 'src/common/dto/list.response';

export class AdoptionRequestListResponse extends ListResponseDto<AdoptionRequest> {}
