import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/public/home/home.component').then((m) => m.HomeComponent)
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

