import { Component } from '@angular/core';
import { NavItem, RoleShellComponent } from '../shared/components/role-shell/role-shell.component';

@Component({
  selector: 'app-worker-layout',
  standalone: true,
  imports: [RoleShellComponent],
  template: `<app-role-shell roleTitle="Field Worker" [navItems]="navItems" />`
})
export class WorkerLayoutComponent {
  navItems: NavItem[] = [
    { label: 'Dashboard', route: '/worker/dashboard', icon: 'dashboard' },
    { label: 'My Tasks', route: '/worker/tasks', icon: 'assignment' },
    { label: 'Work History', route: '/worker/history', icon: 'history' }
  ];
}
