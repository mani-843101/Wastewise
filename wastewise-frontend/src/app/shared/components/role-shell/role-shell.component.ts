import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationBellComponent } from '../notification-bell/notification-bell.component';

export interface NavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-role-shell',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    MatIconModule,
    MatButtonModule,
    NotificationBellComponent
  ],
  template: `
    <div class="min-h-screen flex bg-slate-50">
      <!-- Sidebar (Desktop) -->
      <aside class="hidden md:flex md:w-64 md:flex-col bg-white border-r border-slate-200">
        <div class="h-16 px-6 flex items-center gap-3 border-b border-slate-100">
          <div class="h-9 w-9 rounded-lg bg-green-600 flex items-center justify-center text-white">
            <mat-icon class="!text-xl">recycling</mat-icon>
          </div>
          <div>
            <div class="font-bold text-slate-800 leading-tight">WasteWise</div>
            <div class="text-[11px] font-medium text-green-700 uppercase tracking-wider">{{ roleTitle }}</div>
          </div>
        </div>

        <nav class="flex-1 p-4 flex flex-col gap-1">
          @for (item of navItems; track item.route) {
            <a [routerLink]="item.route"
               routerLinkActive="bg-green-50 text-green-700 font-semibold"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
              <mat-icon class="!text-xl">{{ item.icon }}</mat-icon>
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>

        <div class="p-4 border-t border-slate-100">
          <button mat-stroked-button class="w-full !text-slate-700" (click)="auth.logout()">
            <mat-icon>logout</mat-icon>
            Sign Out
          </button>
        </div>
      </aside>

      <!-- Mobile Drawer Overlay -->
      @if (mobileMenuOpen()) {
        <div class="fixed inset-0 z-40 bg-slate-900/40 md:hidden" (click)="mobileMenuOpen.set(false)"></div>
        <aside class="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col md:hidden">
          <div class="h-16 px-5 flex items-center justify-between border-b border-slate-100">
            <span class="font-bold text-slate-800">WasteWise {{ roleTitle }}</span>
            <button mat-icon-button (click)="mobileMenuOpen.set(false)"><mat-icon>close</mat-icon></button>
          </div>
          <nav class="flex-1 p-4 flex flex-col gap-1">
            @for (item of navItems; track item.route) {
              <a [routerLink]="item.route"
                 (click)="mobileMenuOpen.set(false)"
                 routerLinkActive="bg-green-50 text-green-700 font-semibold"
                 class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-600">
                <mat-icon>{{ item.icon }}</mat-icon>
                <span>{{ item.label }}</span>
              </a>
            }
          </nav>
          <div class="p-4 border-t border-slate-100">
            <button mat-stroked-button class="w-full" (click)="auth.logout()">Sign Out</button>
          </div>
        </aside>
      }

      <!-- Main Content Area -->
      <div class="flex-1 flex flex-col min-w-0">
        <header class="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <button mat-icon-button class="md:!hidden" (click)="mobileMenuOpen.set(true)">
              <mat-icon>menu</mat-icon>
            </button>
            <span class="text-sm font-medium text-slate-500 hidden sm:inline">
              Welcome, <strong class="text-slate-800">{{ auth.currentUser()?.fullName }}</strong>
            </span>
          </div>

          <div class="flex items-center gap-3">
            <app-notification-bell />
            <span class="hidden sm:inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
              {{ auth.currentUser()?.role }}
            </span>
          </div>
        </header>

        <main class="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          <router-outlet />
        </main>
      </div>
    </div>
  `
})
export class RoleShellComponent {
  @Input({ required: true }) roleTitle!: string;
  @Input({ required: true }) navItems: NavItem[] = [];
  mobileMenuOpen = signal(false);

  constructor(public auth: AuthService) {}
}
