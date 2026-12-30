import { Routes } from '@angular/router';
import { CitizenLayoutComponent } from './citizen-layout.component';
import { CitizenDashboardComponent } from './dashboard/citizen-dashboard.component';
import { ReportWasteComponent } from './report-waste/report-waste.component';
import { MyComplaintsComponent } from './my-complaints/my-complaints.component';
import { ComplaintDetailComponent } from './complaint-detail/complaint-detail.component';
import { MyFeedbackComponent } from './feedback/my-feedback.component';

export const CITIZEN_ROUTES: Routes = [
  {
    path: '',
    component: CitizenLayoutComponent,
    children: [
      { path: 'dashboard', component: CitizenDashboardComponent },
      { path: 'report', component: ReportWasteComponent },
      { path: 'complaints', component: MyComplaintsComponent },
      { path: 'complaints/:id', component: ComplaintDetailComponent },
      { path: 'feedback', component: MyFeedbackComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];
