import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output, signal, SimpleChanges, ViewChild } from '@angular/core';
import * as L from 'leaflet';
import { GoogleMapsLoaderService } from '../../../core/services/google-maps-loader.service';

@Component({
  selector: 'app-map-picker',
  standalone: true,
  template: `
    <div class="rounded-xl overflow-hidden border border-slate-200">
      <div #mapContainer class="w-full h-72 z-0"></div>
      <div class="bg-slate-50 px-3 py-2 text-xs text-slate-600 flex justify-between items-center gap-2">
        <span>Click anywhere on the map to pin waste location ({{ provider() }})</span>
        <span class="font-mono font-medium shrink-0">{{ lat.toFixed(5) }}, {{ lng.toFixed(5) }}</span>
      </div>
    </div>
  `
})
export class MapPickerComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;
  @Input() lat = 12.9716;
  @Input() lng = 77.5946;
  @Output() locationSelected = new EventEmitter<{ lat: number; lng: number }>();

  provider = signal<'Google Maps' | 'OpenStreetMap'>('OpenStreetMap');

  private gMap?: google.maps.Map;
  private gMarker?: google.maps.Marker;
  private leafletMap?: L.Map;
  private leafletMarker?: L.CircleMarker;

  constructor(private gmapsLoader: GoogleMapsLoaderService) {}

  async ngAfterViewInit(): Promise<void> {
    const loaded = await this.gmapsLoader.load();
    if (loaded) {
      this.provider.set('Google Maps');
      this.initGoogleMap();
    } else {
      this.provider.set('OpenStreetMap');
      this.initLeafletMap();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['lat'] || changes['lng']) && !Number.isNaN(this.lat) && !Number.isNaN(this.lng)) {
      if (this.gMap && this.gMarker) {
        const pos = { lat: this.lat, lng: this.lng };
        this.gMarker.setPosition(pos);
        this.gMap.panTo(pos);
        this.gMap.setZoom(16);
      } else if (this.leafletMap) {
        this.placeLeafletMarker(this.lat, this.lng);
        this.leafletMap.setView([this.lat, this.lng], 16, { animate: true });
      }
    }
  }

  private initGoogleMap() {
    const center = { lat: this.lat, lng: this.lng };
    this.gMap = new google.maps.Map(this.mapContainer.nativeElement, {
      center,
      zoom: 14,
      mapTypeControl: true,
      streetViewControl: false,
      fullscreenControl: true
    });

    this.gMarker = new google.maps.Marker({
      position: center,
      map: this.gMap,
      draggable: true,
      title: 'Waste Location'
    });

    this.gMap.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return;
      this.updateCoords(e.latLng.lat(), e.latLng.lng());
    });

    this.gMarker.addListener('dragend', () => {
      const pos = this.gMarker?.getPosition();
      if (!pos) return;
      this.updateCoords(pos.lat(), pos.lng());
    });
  }

  private updateCoords(lat: number, lng: number) {
    this.lat = lat;
    this.lng = lng;
    this.gMarker?.setPosition({ lat, lng });
    this.locationSelected.emit({ lat, lng });
  }

  private initLeafletMap() {
    this.leafletMap = L.map(this.mapContainer.nativeElement).setView([this.lat, this.lng], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.leafletMap);

    this.placeLeafletMarker(this.lat, this.lng);

    this.leafletMap.on('click', (e: L.LeafletMouseEvent) => {
      this.lat = e.latlng.lat;
      this.lng = e.latlng.lng;
      this.placeLeafletMarker(this.lat, this.lng);
      this.locationSelected.emit({ lat: this.lat, lng: this.lng });
    });

    setTimeout(() => this.leafletMap?.invalidateSize(), 200);
  }

  private placeLeafletMarker(lat: number, lng: number) {
    if (!this.leafletMap) return;
    if (this.leafletMarker) {
      this.leafletMarker.setLatLng([lat, lng]);
    } else {
      this.leafletMarker = L.circleMarker([lat, lng], {
        radius: 9,
        fillColor: '#16A34A',
        color: '#166534',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.85
      }).addTo(this.leafletMap);
    }
  }

  ngOnDestroy(): void {
    this.leafletMap?.remove();
    this.gMarker?.setMap(null);
  }
}
