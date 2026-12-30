import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, SimpleChanges, ViewChild } from '@angular/core';
import * as L from 'leaflet';
import { Complaint } from '../../models/complaint.model';

@Component({
  selector: 'app-map-viewer',
  standalone: true,
  template: `
    <div class="rounded-xl overflow-hidden border border-slate-200">
      <div #mapContainer [style.height]="height" class="w-full z-0"></div>
    </div>
  `
})
export class MapViewerComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;
  @Input() complaints: Complaint[] = [];
  @Input() height = '360px';

  private map?: L.Map;
  private markerLayer = L.layerGroup();

  ngAfterViewInit(): void {
    this.map = L.map(this.mapContainer.nativeElement).setView([12.9716, 77.5946], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);
    this.markerLayer.addTo(this.map);
    this.renderMarkers();
    setTimeout(() => this.map?.invalidateSize(), 200);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['complaints'] && this.map) {
      this.renderMarkers();
    }
  }

  private renderMarkers() {
    this.markerLayer.clearLayers();
    if (!this.map || this.complaints.length === 0) return;

    const bounds: L.LatLngExpression[] = [];
    for (const c of this.complaints) {
      const lat = Number(c.location.latitude);
      const lng = Number(c.location.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lng)) continue;

      const color = c.priorityLevel === 'HIGH' ? '#DC2626' : c.priorityLevel === 'MEDIUM' ? '#F59E0B' : '#16A34A';
      const marker = L.circleMarker([lat, lng], {
        radius: 9,
        fillColor: color,
        color: '#FFFFFF',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9
      });

      marker.bindPopup(`
        <div style="min-width:180px;font-family:Inter,sans-serif;">
          <div style="font-weight:700;color:#1E293B;">${c.ticketNumber}</div>
          <div style="font-size:13px;margin:2px 0;">${c.title}</div>
          <div style="font-size:12px;color:#64748B;">${c.location.areaName} &bull; ${c.categoryName}</div>
          <div style="font-size:12px;margin-top:4px;"><strong>Priority:</strong> ${c.priorityLevel} (${c.priorityScore})</div>
          <div style="font-size:12px;"><strong>Status:</strong> ${c.status}</div>
        </div>
      `);
      marker.addTo(this.markerLayer);
      bounds.push([lat, lng]);
    }

    if (bounds.length > 0) {
      this.map.fitBounds(L.latLngBounds(bounds), { padding: [32, 32], maxZoom: 15 });
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }
}
