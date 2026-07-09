import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: any): boolean {
    // Get the roles specified by the decorator
    const roles = this.reflector.get(Roles, context.getHandler());

    // If no roles are specified, allow access
    if (!roles) {
      return true;
    }

    // Get the user from the request object
    const { user } = context.switchToHttp().getRequest();

    // If user is not available, allow access
    if (!user) {
      return true;
    }

    // Check if the user has the required roles
    return this.matchRoles(roles, user.roles.map(({ rl_name }) => rl_name));
  }

  // Check if the user has any of the allowed roles
  matchRoles(allowedRoles: string[], userRoles: string[]): boolean {
    // Check if the user has the role
    const hasRole = userRoles.some(role => allowedRoles.includes(role));
    return hasRole;
  }
}