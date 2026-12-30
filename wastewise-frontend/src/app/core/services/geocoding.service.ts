import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, map, Observable, of, switchMap } from 'rxjs';

export interface PlaceSuggestion {
  displayName: string;
  addressLine: string;
  areaName: string;
  city: string;
  postalCode: string;
  lat: number;
  lng: number;
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] }; // [lng, lat]
  properties: {
    name?: string;
    street?: string;
    district?: string;
    locality?: string;
    city?: string;
    county?: string;
    state?: string;
    country?: string;
    countrycode?: string;
    postcode?: string;
  };
}

interface PhotonResponse {
  features: PhotonFeature[];
}

interface NominatimAddress {
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  quarter?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  state_district?: string;
  postcode?: string;
}

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
  address?: NominatimAddress;
}

@Injectable({ providedIn: 'root' })
export class GeocodingService {
  private readonly photonUrl = 'https://photon.komoot.io/api/';
  private readonly nominatimUrl = 'https://nominatim.openstreetmap.org';

  constructor(private http: HttpClient) {}

  /**
   * Fuzzy typeahead search (handles typos like "swarget" -> "Swargate")
   * using Komoot Photon (OpenStreetMap), with Nominatim fallback.
   */
  searchPlaces(query: string): Observable<PlaceSuggestion[]> {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return of([]);
    }

    const params = new HttpParams()
      .set('q', trimmed)
      .set('limit', '8')
      .set('lang', 'en')
      .set('lat', '20.5937')
      .set('lon', '78.9629');

    return this.http.get<PhotonResponse>(this.photonUrl, { params }).pipe(
      map((res) => {
        const features = res?.features ?? [];
        const sorted = [...features].sort((a, b) => {
          const aIn = a.properties.countrycode?.toUpperCase() === 'IN' ? 0 : 1;
          const bIn = b.properties.countrycode?.toUpperCase() === 'IN' ? 0 : 1;
          return aIn - bIn;
        });
        return sorted.slice(0, 6).map((f) => this.photonToSuggestion(f));
      }),
      switchMap((list) => (list.length > 0 ? of(list) : this.searchNominatim(trimmed))),
      catchError(() => this.searchNominatim(trimmed))
    );
  }

  private searchNominatim(query: string): Observable<PlaceSuggestion[]> {
    const params = new HttpParams()
      .set('format', 'jsonv2')
      .set('addressdetails', '1')
      .set('limit', '6')
      .set('countrycodes', 'in')
      .set('q', query);

    return this.http.get<NominatimResult[]>(`${this.nominatimUrl}/search`, { params }).pipe(
      map((results) => results.map((r) => this.nominatimToSuggestion(r))),
      catchError(() => of([]))
    );
  }

  reverseGeocode(lat: number, lng: number): Observable<PlaceSuggestion | null> {
    const params = new HttpParams()
      .set('format', 'jsonv2')
      .set('addressdetails', '1')
      .set('lat', lat.toString())
      .set('lon', lng.toString());

    return this.http.get<NominatimResult>(`${this.nominatimUrl}/reverse`, { params }).pipe(
      map((r) => (r?.display_name ? this.nominatimToSuggestion(r) : null)),
      catchError(() => of(null))
    );
  }

  private photonToSuggestion(f: PhotonFeature): PlaceSuggestion {
    const p = f.properties ?? {};
    const [lng, lat] = f.geometry.coordinates;
    const addressLine = p.name || p.street || p.locality || p.district || '';
    const areaName = p.district || p.locality || p.street || p.name || p.city || '';
    const city = p.city || p.county || p.state || '';
    const parts = [p.name, p.street, p.district || p.locality, p.city, p.state, p.country].filter(
      (v, i, arr) => !!v && arr.indexOf(v) === i
    );

    return {
      displayName: parts.join(', '),
      addressLine: addressLine || parts[0] || '',
      areaName: areaName || city,
      city,
      postalCode: p.postcode || '',
      lat,
      lng
    };
  }

  private nominatimToSuggestion(r: NominatimResult): PlaceSuggestion {
    const addr = r.address ?? {};
    const areaName =
      addr.suburb || addr.neighbourhood || addr.quarter || addr.city_district || addr.town || addr.village || '';
    const city = addr.city || addr.town || addr.state_district || addr.village || '';
    const firstPart = r.display_name.split(',')[0]?.trim() || '';
    const addressLine = addr.road || firstPart || r.display_name;

    return {
      displayName: r.display_name,
      addressLine,
      areaName: areaName || firstPart,
      city,
      postalCode: addr.postcode || '',
      lat: parseFloat(r.lat),
      lng: parseFloat(r.lon)
    };
  }
}
