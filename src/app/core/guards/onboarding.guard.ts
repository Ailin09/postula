import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { OnboardingService } from '../services/onboarding.service.ts';

export const requireOnboardingComplete: CanActivateFn = async () => {
  const onboarding = inject(OnboardingService);
  const router = inject(Router);
  if (!onboarding.ready()) {
    await onboarding.load();
  }
  if (!onboarding.completed()) {
    return router.createUrlTree(['/onboarding']);
  }
  return true;
};

export const redirectIfOnboarded: CanActivateFn = async () => {
  const onboarding = inject(OnboardingService);
  const router = inject(Router);
  if (!onboarding.ready()) {
    await onboarding.load();
  }
  if (onboarding.completed()) {
    return router.createUrlTree(['/']);
  }
  return true;
};
