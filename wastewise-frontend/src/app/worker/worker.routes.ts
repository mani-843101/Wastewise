import { Routes } from '@angular/router';
import { WorkerLayoutComponent } from './worker-layout.component';
import { WorkerDashboardComponent } from './dashboard/worker-dashboard.component';
import { MyTasksComponent } from './tasks/my-tasks.component';
import { TaskDetailComponent } from './tasks/task-detail.component';
import { WorkHistoryComponent } from './history/work-history.component';

export const WORKER_ROUTES: Routes = [
  {
    path: '',
    component: WorkerLayoutComponent,
    children: [
      { path: 'dashboard', component: WorkerDashboardComponent },
      { path: 'tasks', component: MyTasksComponent },
      { path: 'tasks/:id', component: TaskDetailComponent },
      { path: 'history', component: WorkHistoryComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];
