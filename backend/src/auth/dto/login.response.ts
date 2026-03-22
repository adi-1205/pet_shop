import { ApiResponseDto } from 'src/common/dto/api.response';
import { ROLE } from 'generated/prisma/client';

class _LoginUser {
  id: string;
  email: string;
  name: string;
  role: ROLE;
}

class _LoginResponse {
  token: string;
  user: _LoginUser;
}

export class LoginResponse extends ApiResponseDto<_LoginResponse> {}
