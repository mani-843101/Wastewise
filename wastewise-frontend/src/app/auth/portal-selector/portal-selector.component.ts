import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

interface PortalCard {
  role: 'CITIZEN' | 'ADMIN' | 'WORKER';
  title: string;
  subtitle: string;
  icon: string;
  bgClass: string;
  iconClass: string;
  buttonText: string;
  registerLink?: string;
}

@Component({
  selector: 'app-portal-selector',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule],
  template: `
    <div class="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-12">
      <div class="max-w-5xl w-full mx-auto">
        <!-- Brand Header -->
        <div class="text-center mb-10">
          <div class="inline-flex h-14 w-14 rounded-2xl bg-green-600 items-center justify-center text-white shadow-sm mb-4">
            <mat-icon class="!text-3xl !w-8 !h-8">recycling</mat-icon>
          </div>
          <h1 class="text-3xl font-bold text-slate-800 m-0">WasteWise</h1>
          <p class="text-sm text-slate-500 mt-2 max-w-md mx-auto">
            Smart Waste Collection &amp; Management System — choose your portal below to sign in.
          </p>
        </div>

        <!-- 3 Role Portal Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          @for (p of portals; track p.role) {
            <div class="ww-card p-7 flex flex-col justify-between transition-all hover:shadow-lg hover:border-green-400">
              <div>
                <div class="h-12 w-12 rounded-xl flex items-center justify-center mb-5" [ngClass]="p.bgClass">
                  <mat-icon [ngClass]="p.iconClass">{{ p.icon }}</mat-icon>
                </div>
                <h2 class="text-lg font-bold text-slate-800 mb-1.5">{{ p.title }}</h2>
                <p class="text-sm text-slate-500 leading-relaxed mb-6">{{ p.subtitle }}</p>
              </div>

              <div class="flex flex-col gap-2.5">
                <a mat-flat-button
                   [routerLink]="['/auth/login']"
                   [queryParams]="{ role: p.role }"
                   class="ww-btn-primary !h-11 !rounded-lg font-semibold w-full text-center">
                  {{ p.buttonText }}
                </a>
                @if (p.registerLink) {
                  <a [routerLink]="p.registerLink"
                     class="text-xs font-medium text-green-700 hover:underline text-center">
                    New citizen? Create an account
                  </a>
                } @else {
                  <span class="text-[11px] text-slate-400 text-center">
                    Managed by municipal administrator
                  </span>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class PortalSelectorComponent {
  portals: PortalCard[] = [
    {
      role: 'CITIZEN',
      title: 'Citizen Module',
      subtitle: 'Report waste with live map location & photos, track status progress, and submit feedback.',
      icon: 'person',
      bgClass: 'bg-green-100',
      iconClass: 'text-green-700',
      buttonText: 'Sign in as Citizen',
      registerLink: '/auth/register'
    },
    {
      role: 'ADMIN',
      title: 'Admin Module',
      subtitle: 'Monitor city-wide analytics, verify complaints, override priority scores, dispatch workers, and export reports.',
      icon: 'admin_panel_settings',
      bgClass: 'bg-blue-100',
      iconClass: 'text-blue-700',
      buttonText: 'Sign in as Admin'
    },
    {
      role: 'WORKER',
      title: 'Worker Module',
      subtitle: 'View assigned pickup routes on the map, update availability, upload completion photos, and close tasks.',
      icon: 'engineering',
      bgClass: 'bg-amber-100',
      iconClass: 'text-amber-700',
      buttonText: 'Sign in as Worker'
    }
  ];
}
