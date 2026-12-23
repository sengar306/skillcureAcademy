import { Component } from '@angular/core';
import { StaffDashboardComponent } from './staff-dashboard.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [StaffDashboardComponent],
  template: `<app-staff-dashboard />`
})
export class AdminDashboardComponent {}
