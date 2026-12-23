import { Routes } from '@angular/router';
import { guestRedirectGuard, staffAuthGuard, studentAuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/public/home/home.component').then((m) => m.HomeComponent)
  },
  {
    path: 'login',
    canActivate: [guestRedirectGuard],
    loadComponent: () =>
      import('./features/auth/student-login/student-login.component').then((m) => m.StudentLoginComponent)
  },
  {
    path: 'student/onboarding',
    canActivate: [studentAuthGuard],
    loadComponent: () =>
      import('./features/student/onboarding/student-onboarding.component').then((m) => m.StudentOnboardingComponent)
  },
  {
    path: 'student/dashboard',
    canActivate: [studentAuthGuard],
    loadComponent: () =>
      import('./features/student/dashboard/student-dashboard.component').then((m) => m.StudentDashboardComponent)
  },
  {
    path: 'admin/login',
    canActivate: [guestRedirectGuard],
    loadComponent: () =>
      import('./features/auth/staff-login/staff-login.component').then((m) => m.StaffLoginComponent)
  },
  {
    path: 'admin/dashboard',
    canActivate: [staffAuthGuard],
    loadComponent: () =>
      import('./features/admin/dashboard/staff-dashboard.component').then((m) => m.StaffDashboardComponent)
  },
  {
    path: 'admin/crm',
    canActivate: [staffAuthGuard],
    loadComponent: () =>
      import('./features/admin/dashboard/staff-dashboard.component').then((m) => m.StaffDashboardComponent)
  },
  {
    path: 'about',
    loadComponent: () => import('./features/public/about/about.component').then((m) => m.AboutComponent)
  },
  {
    path: 'courses',
    loadComponent: () =>
      import('./features/public/courses/course-list/course-list.component').then((m) => m.CourseListComponent)
  },
  {
    path: 'courses/:slug',
    loadComponent: () =>
      import('./features/public/courses/course-detail/course-detail.component').then((m) => m.CourseDetailComponent)
  },
  {
    path: 'placements',
    loadComponent: () =>
      import('./features/public/placements/placements.component').then((m) => m.PlacementsComponent)
  },
  {
    path: 'certificate',
    loadComponent: () =>
      import('./features/public/certificate/certificate.component').then((m) => m.CertificateComponent)
  },
  {
    path: 'contact',
    loadComponent: () => import('./features/public/contact/contact.component').then((m) => m.ContactComponent)
  },
  {
    path: 'privacy-policy',
    data: { policyKey: 'privacy' },
    loadComponent: () => import('./features/public/policies/policy.component').then((m) => m.PolicyComponent)
  },
  {
    path: 'refund-policy',
    data: { policyKey: 'refund' },
    loadComponent: () => import('./features/public/policies/policy.component').then((m) => m.PolicyComponent)
  },
  {
    path: 'terms-and-conditions',
    data: { policyKey: 'terms' },
    loadComponent: () => import('./features/public/policies/policy.component').then((m) => m.PolicyComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];

