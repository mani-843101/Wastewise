import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, map, Observable, of } from 'rxjs';

export interface PlaceSuggestion {
  displayName: string;
  addressLine: string;
  areaName: string;
  city: string;
  postalCode: string;
  lat: number;
  lng: number;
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
  private readonly baseUrl = 'https://nominatim.openstreetmap.org';

  constructor(private http: HttpClient) {}

  searchPlaces(query: string): Observable<PlaceSuggestion[]> {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      return of([]);
    }

    const params = new HttpParams()
      .set('format', 'jsonv2')
      .set('addressdetails', '1')
      .set('limit', '6')
      .set('countrycodes', 'in')
      .set('q', trimmed);

    return this.http.get<NominatimResult[]>(`${this.baseUrl}/search`, { params }).pipe(
      map((results) => results.map((r) => this.toSuggestion(r))),
      catchError(() => of([]))
    );
  }

  reverseGeocode(lat: number, lng: number): Observable<PlaceSuggestion | null> {
    const params = new HttpParams()
      .set('format', 'jsonv2')
      .set('addressdetails', '1')
      .set('lat', lat.toString())
      .set('lon', lng.toString());

    return this.http.get<NominatimResult>(`${this.baseUrl}/reverse`, { params }).pipe(
      map((r) => (r?.display_name ? this.toSuggestion(r) : null)),
      catchError(() => of(null))
    );
  }

  private toSuggestion(r: NominatimResult): PlaceSuggestion {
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
