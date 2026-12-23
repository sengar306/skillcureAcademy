import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const studentAuthGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated() || !auth.isStudent()) {
    return router.createUrlTree(['/login']);
  }

  const isOnboardingRoute = state.url.startsWith('/student/onboarding');
  if (auth.onboardingRequired() && !isOnboardingRoute) {
    return router.createUrlTree(['/student/onboarding']);
  }

  return true;
};

export const staffAuthGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated() || !auth.isStaff()) {
    return router.createUrlTree(['/admin/login']);
  }

  return true;
};

export const guestRedirectGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return router.createUrlTree([auth.getDefaultRoute()]);
  }

  return true;
};

