// src/auth/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from './roles.enum';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Si la route n'a pas le décorateur @Roles(), on laisse passer
    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user; // Injecté par JwtAuthGuard + JwtStrategy

    // CORRECTION : Égalité stricte (ex: "ADMIN" === "ADMIN")
    const hasRole = requiredRoles.some((role) => user?.role?.toUpperCase() === role?.toUpperCase());

    if (!hasRole) {
      throw new ForbiddenException(
        "Vous n'avez pas les permissions pour accéder à cette ressource.",
      );
    }

    return true;
  }
}
