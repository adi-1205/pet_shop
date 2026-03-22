import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { ROLE } from 'generated/prisma/enums';
import { MESSAGE } from '../constants/message.constants';
import { RequestWithUser } from '../types';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<ROLE[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles?.length) {
      return true;
    }
    const { user } = context.switchToHttp().getRequest<RequestWithUser>();
    console.log(user);
    if (!user?.role) {
      throw new ForbiddenException(MESSAGE.ERROR.RBAC.ACCESS_DENIED);
    }
    const hasRole = requiredRoles.includes(user.role as ROLE);
    if (!hasRole) {
      throw new ForbiddenException(MESSAGE.ERROR.RBAC.ACCESS_DENIED);
    }
    return true;
  }
}
