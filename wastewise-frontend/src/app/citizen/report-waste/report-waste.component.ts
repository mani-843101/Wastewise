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
import { MatSnackBar } from '@angular/material/snack-bar';
import { CitizenService } from '../services/citizen.service';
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
    MapPickerComponent
  ],
  template: `
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800 m-0">Report Waste</h1>
      <p class="text-sm text-slate-500 mt-1">Pin the exact location on the map and attach photos for municipal pickup.</p>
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
        <app-map-picker [lat]="form.controls.latitude.value" [lng]="form.controls.longitude.value"
                        (locationSelected)="onLocationSelected($event)" />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <mat-form-field appearance="outline" class="sm:col-span-2">
            <mat-label>Street Address / Landmark</mat-label>
            <input matInput formControlName="addressLine">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Area / Ward Name</mat-label>
            <input matInput formControlName="areaName" placeholder="Indiranagar">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>City</mat-label>
            <input matInput formControlName="city" placeholder="Bengaluru">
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
  submitting = signal(false);
  selectedFiles: File[] = [];
  form;

  constructor(
    private fb: FormBuilder,
    private citizenService: CitizenService,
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
      latitude: [12.9716, Validators.required],
      longitude: [77.5946, Validators.required],
      sensitiveZone: [false]
    });
  }

  ngOnInit(): void {
    this.citizenService.getCategories().subscribe((cats) => this.categories.set(cats));
  }

  onLocationSelected(coords: { lat: number; lng: number }) {
    this.form.patchValue({ latitude: coords.lat, longitude: coords.lng });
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
