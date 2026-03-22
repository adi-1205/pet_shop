import { ApiResponseDto } from './api.response';

class ListMeta {
  total: number;
  page: number;
  limit: number;
}

class List<T> {
  items: T[];
  meta: ListMeta;
}

export class ListResponseDto<T> extends ApiResponseDto<List<T>> {}
