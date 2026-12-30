import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-map-picker',
  standalone: true,
  template: `
    <div class="rounded-xl overflow-hidden border border-slate-200">
      <div #mapContainer class="w-full h-72 z-0"></div>
      <div class="bg-slate-50 px-3 py-2 text-xs text-slate-600 flex justify-between items-center">
        <span>Click anywhere on the map to pin waste location</span>
        <span class="font-mono font-medium">{{ lat.toFixed(5) }}, {{ lng.toFixed(5) }}</span>
      </div>
    </div>
  `
})
export class MapPickerComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;
  @Input() lat = 12.9716;
  @Input() lng = 77.5946;
  @Output() locationSelected = new EventEmitter<{ lat: number; lng: number }>();

  private map?: L.Map;
  private marker?: L.CircleMarker;

  ngAfterViewInit(): void {
    this.map = L.map(this.mapContainer.nativeElement).setView([this.lat, this.lng], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.placeMarker(this.lat, this.lng);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.lat = e.latlng.lat;
      this.lng = e.latlng.lng;
      this.placeMarker(this.lat, this.lng);
      this.locationSelected.emit({ lat: this.lat, lng: this.lng });
    });

    setTimeout(() => this.map?.invalidateSize(), 200);
  }

  private placeMarker(lat: number, lng: number) {
    if (!this.map) return;
    if (this.marker) {
      this.marker.setLatLng([lat, lng]);
    } else {
      this.marker = L.circleMarker([lat, lng], {
        radius: 9,
        fillColor: '#16A34A',
        color: '#166534',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.85
      }).addTo(this.map);
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }
}
