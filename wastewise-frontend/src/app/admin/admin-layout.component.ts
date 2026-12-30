import { Component } from '@angular/core';
import { NavItem, RoleShellComponent } from '../shared/components/role-shell/role-shell.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RoleShellComponent],
  template: `<app-role-shell roleTitle="Municipal Admin" [navItems]="navItems" />`
})
export class AdminLayoutComponent {
  navItems: NavItem[] = [
    { label: 'Dashboard', route: '/admin/dashboard', icon: 'analytics' },
    { label: 'Complaints & Dispatch', route: '/admin/complaints', icon: 'map' },
    { label: 'Users & Workers', route: '/admin/users', icon: 'group' },
    { label: 'Reports & Export', route: '/admin/reports', icon: 'summarize' }
  ];
}
