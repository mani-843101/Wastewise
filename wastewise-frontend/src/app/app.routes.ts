import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadChildren: () => import('./auth/auth.routes').then((m) => m.AUTH_ROUTES)
  },
  {
    path: 'citizen',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['CITIZEN'] },
    loadChildren: () => import('./citizen/citizen.routes').then((m) => m.CITIZEN_ROUTES)
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] },
    loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES)
  },
  {
    path: 'worker',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['WORKER'] },
    loadChildren: () => import('./worker/worker.routes').then((m) => m.WORKER_ROUTES)
  },
  { path: '', redirectTo: 'auth/portal', pathMatch: 'full' },
  { path: '**', redirectTo: 'auth/portal' }
];
