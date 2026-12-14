import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';

export const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    title: 'AngularFX - Live Forex Dashboard'
  },
  {
    // Wildcard route - redirect anything unknown to home
    path: '**',
    redirectTo: ''
  }
];
