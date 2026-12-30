import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, signal, SimpleChanges, ViewChild } from '@angular/core';
import * as L from 'leaflet';
import { Complaint } from '../../models/complaint.model';
import { GoogleMapsLoaderService } from '../../../core/services/google-maps-loader.service';

@Component({
  selector: 'app-map-viewer',
  standalone: true,
  template: `
    <div class="rounded-xl overflow-hidden border border-slate-200 relative">
      <div #mapContainer [style.height]="height" class="w-full z-0"></div>
      <span class="absolute bottom-2 left-2 z-[400] px-2 py-0.5 rounded bg-white/90 text-[10px] font-semibold text-slate-600 shadow-sm">
        {{ provider() }}
      </span>
    </div>
  `
})
export class MapViewerComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;
  @Input() complaints: Complaint[] = [];
  @Input() height = '360px';

  provider = signal<'Google Maps' | 'OpenStreetMap'>('OpenStreetMap');

  private gMap?: google.maps.Map;
  private gMarkers: google.maps.Marker[] = [];
  private gInfoWindow?: google.maps.InfoWindow;
  private leafletMap?: L.Map;
  private markerLayer = L.layerGroup();

  constructor(private gmapsLoader: GoogleMapsLoaderService) {}

  async ngAfterViewInit(): Promise<void> {
    const loaded = await this.gmapsLoader.load();
    if (loaded) {
      this.provider.set('Google Maps');
      this.gMap = new google.maps.Map(this.mapContainer.nativeElement, {
        center: { lat: 12.9716, lng: 77.5946 },
        zoom: 12,
        mapTypeControl: true,
        streetViewControl: false
      });
      this.gInfoWindow = new google.maps.InfoWindow();
      this.renderGoogleMarkers();
    } else {
      this.provider.set('OpenStreetMap');
      this.leafletMap = L.map(this.mapContainer.nativeElement).setView([12.9716, 77.5946], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(this.leafletMap);
      this.markerLayer.addTo(this.leafletMap);
      this.renderLeafletMarkers();
      setTimeout(() => this.leafletMap?.invalidateSize(), 200);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['complaints']) {
      if (this.gMap) {
        this.renderGoogleMarkers();
      } else if (this.leafletMap) {
        this.renderLeafletMarkers();
      }
    }
  }

  private renderGoogleMarkers() {
    this.gMarkers.forEach((m) => m.setMap(null));
    this.gMarkers = [];
    if (!this.gMap || this.complaints.length === 0) return;

    const bounds = new google.maps.LatLngBounds();
    for (const c of this.complaints) {
      const lat = Number(c.location.latitude);
      const lng = Number(c.location.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lng)) continue;

      const color = this.priorityColor(c.priorityLevel);
      const marker = new google.maps.Marker({
        position: { lat, lng },
        map: this.gMap,
        title: `${c.ticketNumber} - ${c.title}`,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: color,
          fillOpacity: 0.95,
          strokeColor: '#FFFFFF',
          strokeWeight: 2,
          scale: 9
        }
      });

      marker.addListener('click', () => {
        this.gInfoWindow?.setContent(this.buildPopupHtml(c));
        this.gInfoWindow?.open({ anchor: marker, map: this.gMap });
      });

      this.gMarkers.push(marker);
      bounds.extend({ lat, lng });
    }

    if (this.gMarkers.length === 1) {
      this.gMap.setCenter(bounds.getCenter());
      this.gMap.setZoom(15);
    } else if (this.gMarkers.length > 1) {
      this.gMap.fitBounds(bounds, 40);
    }
  }

  private renderLeafletMarkers() {
    this.markerLayer.clearLayers();
    if (!this.leafletMap || this.complaints.length === 0) return;

    const bounds: L.LatLngExpression[] = [];
    for (const c of this.complaints) {
      const lat = Number(c.location.latitude);
      const lng = Number(c.location.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lng)) continue;

      const marker = L.circleMarker([lat, lng], {
        radius: 9,
        fillColor: this.priorityColor(c.priorityLevel),
        color: '#FFFFFF',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9
      });
      marker.bindPopup(this.buildPopupHtml(c));
      marker.addTo(this.markerLayer);
      bounds.push([lat, lng]);
    }

    if (bounds.length > 0) {
      this.leafletMap.fitBounds(L.latLngBounds(bounds), { padding: [32, 32], maxZoom: 15 });
    }
  }

  private priorityColor(level: string): string {
    return level === 'HIGH' ? '#DC2626' : level === 'MEDIUM' ? '#F59E0B' : '#16A34A';
  }

  private buildPopupHtml(c: Complaint): string {
    return `
      <div style="min-width:180px;font-family:Inter,sans-serif;">
        <div style="font-weight:700;color:#1E293B;">${c.ticketNumber}</div>
        <div style="font-size:13px;margin:2px 0;">${c.title}</div>
        <div style="font-size:12px;color:#64748B;">${c.location.areaName} &bull; ${c.categoryName}</div>
        <div style="font-size:12px;margin-top:4px;"><strong>Priority:</strong> ${c.priorityLevel} (${c.priorityScore})</div>
        <div style="font-size:12px;"><strong>Status:</strong> ${c.status}</div>
      </div>
    `;
  }

  ngOnDestroy(): void {
    this.gMarkers.forEach((m) => m.setMap(null));
    this.leafletMap?.remove();
  }
}
