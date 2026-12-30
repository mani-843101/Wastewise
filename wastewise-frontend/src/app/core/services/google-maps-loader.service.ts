import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class GoogleMapsLoaderService {
  private loadPromise?: Promise<boolean>;

  get hasApiKey(): boolean {
    return !!environment.googleMapsApiKey?.trim();
  }

  load(): Promise<boolean> {
    if (!this.hasApiKey) {
      return Promise.resolve(false);
    }

    if (typeof window !== 'undefined' && (window as unknown as { google?: typeof google }).google?.maps) {
      return Promise.resolve(true);
    }

    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = new Promise<boolean>((resolve) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(environment.googleMapsApiKey.trim())}`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        this.loadPromise = undefined;
        resolve(false);
      };
      document.head.appendChild(script);
    });

    return this.loadPromise;
  }
}
