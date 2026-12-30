import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged, filter, switchMap, tap } from 'rxjs';
import { CitizenService } from '../services/citizen.service';
import { GeocodingService, PlaceSuggestion } from '../../core/services/geocoding.service';
import { WasteCategory } from '../../shared/models/complaint.model';
import { MapPickerComponent } from '../../shared/components/map-picker/map-picker.component';

@Component({
  selector: 'app-report-waste',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatAutocompleteModule,
    MatProgressSpinnerModule,
    MapPickerComponent
  ],
  template: `
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800 m-0">Report Waste</h1>
      <p class="text-sm text-slate-500 mt-1">Search your location, use GPS, or pin directly on the map and attach photos.</p>
    </div>

    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="ww-card p-6 flex flex-col gap-4">
        <mat-form-field appearance="outline">
          <mat-label>Waste Category</mat-label>
          <mat-select formControlName="categoryId">
            @for (cat of categories(); track cat.id) {
              <mat-option [value]="cat.id">{{ cat.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Complaint Title</mat-label>
          <input matInput formControlName="title" placeholder="Overflowing garbage bin near market">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Description</mat-label>
          <textarea matInput rows="3" formControlName="description" placeholder="Describe the waste type and condition..."></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Estimated Waste Quantity</mat-label>
          <mat-select formControlName="wasteQuantity">
            <mat-option value="LOW">Low (Small bags)</mat-option>
            <mat-option value="MEDIUM">Medium (1–2 bins)</mat-option>
            <mat-option value="HIGH">High (Roadside pile)</mat-option>
            <mat-option value="CRITICAL">Critical (Truckload / Hazard)</mat-option>
          </mat-select>
        </mat-form-field>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-2">Upload Waste Photographs (JPG/PNG/WEBP, max 5MB)</label>
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" (change)="onFilesSelected($event)"
                 class="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" />
          @if (selectedFiles.length > 0) {
            <p class="text-xs text-green-700 mt-1">{{ selectedFiles.length }} photo(s) selected</p>
          }
        </div>
      </div>

      <div class="ww-card p-6 flex flex-col gap-4">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-semibold text-slate-600">Select Pickup Location</span>
          <button type="button" mat-stroked-button class="!text-xs !text-green-700 !border-green-300" (click)="useCurrentLocation()" [disabled]="locating()">
            <mat-icon class="!text-base !w-4 !h-4 mr-1">my_location</mat-icon>
            {{ locating() ? 'Locating...' : 'Use Current Location' }}
          </button>
        </div>

        <app-map-picker [lat]="form.controls.latitude.value" [lng]="form.controls.longitude.value"
                        (locationSelected)="onLocationSelected($event)" />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <mat-form-field appearance="outline" class="sm:col-span-2">
            <mat-label>Search Street Address / Landmark</mat-label>
            <mat-icon matPrefix class="text-green-700 mr-2">location_on</mat-icon>
            <input matInput formControlName="addressLine" [matAutocomplete]="auto"
                   placeholder="Type area, road or landmark (e.g. Swargate)..." />
            @if (searchingPlaces()) {
              <mat-spinner matSuffix diameter="18"></mat-spinner>
            }
            <mat-autocomplete #auto="matAutocomplete" [autoActiveFirstOption]="true"
                              [displayWith]="displayPlace"
                              (optionSelected)="onPlaceSelected($event.option.value)">
              @for (place of suggestions(); track place.displayName) {
                <mat-option [value]="place" class="!h-auto !py-2.5">
                  <div class="flex items-start gap-2.5">
                    <mat-icon class="!text-lg text-slate-400 mt-0.5 shrink-0">place</mat-icon>
                    <div class="leading-tight whitespace-normal">
                      <div class="text-sm font-semibold text-slate-800">{{ place.addressLine }}</div>
                      <div class="text-xs text-slate-500 mt-0.5 line-clamp-1">{{ place.displayName }}</div>
                    </div>
                  </div>
                </mat-option>
              }
            </mat-autocomplete>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Area / Ward Name</mat-label>
            <input matInput formControlName="areaName" placeholder="Swargate">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>City</mat-label>
            <input matInput formControlName="city" placeholder="Pune">
          </mat-form-field>
        </div>

        <mat-checkbox formControlName="sensitiveZone" color="primary">
          Near a school, hospital, or water body (Sensitive Zone)
        </mat-checkbox>

        <button mat-flat-button class="ww-btn-primary !h-11 !rounded-lg font-semibold mt-2" [disabled]="submitting()">
          <mat-icon>send</mat-icon>
          {{ submitting() ? 'Submitting...' : 'Submit Waste Complaint' }}
        </button>
      </div>
    </form>
  `
})
export class ReportWasteComponent implements OnInit {
  categories = signal<WasteCategory[]>([]);
  suggestions = signal<PlaceSuggestion[]>([]);
  searchingPlaces = signal(false);
  locating = signal(false);
  submitting = signal(false);
  selectedFiles: File[] = [];
  form;
  private skipNextSearch = false;

  constructor(
    private fb: FormBuilder,
    private citizenService: CitizenService,
    private geocoding: GeocodingService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
    this.form = this.fb.nonNullable.group({
      categoryId: [null as number | null, Validators.required],
      title: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      wasteQuantity: ['MEDIUM', Validators.required],
      addressLine: ['', Validators.required],
      areaName: ['', Validators.required],
      city: [''],
      postalCode: [''],
      latitude: [18.5018, Validators.required],
      longitude: [73.8636, Validators.required],
      sensitiveZone: [false]
    });
  }

  ngOnInit(): void {
    this.citizenService.getCategories().subscribe((cats) => this.categories.set(cats));

    this.form.controls.addressLine.valueChanges.pipe(
      debounceTime(250),
      distinctUntilChanged(),
      filter((value) => {
        if (this.skipNextSearch) {
          this.skipNextSearch = false;
          return false;
        }
        if (typeof value !== 'string' || value.trim().length < 2) {
          this.suggestions.set([]);
          this.searchingPlaces.set(false);
          return false;
        }
        return true;
      }),
      tap(() => this.searchingPlaces.set(true)),
      switchMap((query) => this.geocoding.searchPlaces(query))
    ).subscribe((results) => {
      this.searchingPlaces.set(false);
      this.suggestions.set(results);
    });
  }

  displayPlace(value: PlaceSuggestion | string | null): string {
    if (!value) return '';
    return typeof value === 'string' ? value : value.addressLine;
  }

  onPlaceSelected(place: PlaceSuggestion) {
    this.skipNextSearch = true;
    this.form.patchValue({
      addressLine: place.addressLine,
      areaName: place.areaName,
      city: place.city,
      postalCode: place.postalCode,
      latitude: place.lat,
      longitude: place.lng
    });
    this.suggestions.set([]);
  }

  onLocationSelected(coords: { lat: number; lng: number }) {
    this.form.patchValue({ latitude: coords.lat, longitude: coords.lng });
    this.geocoding.reverseGeocode(coords.lat, coords.lng).subscribe((place) => {
      if (place) {
        this.skipNextSearch = true;
        this.form.patchValue({
          addressLine: place.addressLine,
          areaName: place.areaName,
          city: place.city,
          postalCode: place.postalCode
        });
      }
    });
  }

  useCurrentLocation() {
    if (!navigator.geolocation) {
      this.snackBar.open('Geolocation is not supported by your browser.', 'Close', { duration: 3000 });
      return;
    }
    this.locating.set(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.locating.set(false);
        this.onLocationSelected({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        this.locating.set(false);
        this.snackBar.open('Unable to retrieve your current location. Check browser permission.', 'Close', { duration: 3500 });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.selectedFiles = input.files ? Array.from(input.files) : [];
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.citizenService.submitComplaint(this.form.getRawValue(), this.selectedFiles).subscribe({
      next: (created) => {
        this.submitting.set(false);
        this.snackBar.open(`Complaint ${created.ticketNumber} submitted!`, 'Close', { duration: 4000 });
        this.router.navigate(['/citizen/complaints', created.id]);
      },
      error: () => this.submitting.set(false)
    });
  }
}
