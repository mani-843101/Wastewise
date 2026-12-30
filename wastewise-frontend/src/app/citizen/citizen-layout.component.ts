import { Component } from '@angular/core';
import { NavItem, RoleShellComponent } from '../shared/components/role-shell/role-shell.component';

@Component({
  selector: 'app-citizen-layout',
  standalone: true,
  imports: [RoleShellComponent],
  template: `<app-role-shell roleTitle="Citizen Portal" [navItems]="navItems" />`
})
export class CitizenLayoutComponent {
  navItems: NavItem[] = [
    { label: 'Dashboard', route: '/citizen/dashboard', icon: 'dashboard' },
    { label: 'Report Waste', route: '/citizen/report', icon: 'add_circle' },
    { label: 'My Complaints', route: '/citizen/complaints', icon: 'list_alt' },
    { label: 'My Feedback', route: '/citizen/feedback', icon: 'star' }
  ];
}
