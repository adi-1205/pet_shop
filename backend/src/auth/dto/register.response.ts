import { ApiResponseDto } from 'src/common/dto/api.response';

class _RegisterResponse {
  email: string;
  name: string;
}

export class RegisterResponse extends ApiResponseDto<_RegisterResponse> {}
