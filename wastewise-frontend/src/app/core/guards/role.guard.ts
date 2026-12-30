import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Role } from '../../shared/models/user.model';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const allowedRoles = route.data['roles'] as Role[] | undefined;
  const currentRole = auth.userRole();

  if (currentRole && (!allowedRoles || allowedRoles.includes(currentRole))) {
    return true;
  }
  auth.redirectByRole(currentRole);
  return false;
};
