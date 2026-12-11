import type { Routes } from '@angular/router';
import {
  redirectIfOnboarded,
  requireOnboardingComplete,
} from './core/guards/onboarding.guard.ts';
import { AnalyticsPage } from './features/analytics/analytics.page.ts';
import { ApplicationDetailPage } from './features/applications/application-detail.page.ts';
import { ApplicationFormPage } from './features/applications/application-form.page.ts';
import { ApplicationsPage } from './features/applications/applications.page.ts';
import { ApplicationsShellPage } from './features/applications/applications-shell.page.ts';
import { DashboardPage } from './features/dashboard/dashboard.page.ts';
import { DashboardShellPage } from './features/dashboard/dashboard-shell.page.ts';
import { InterviewFormPage } from './features/interviews/interview-form.page.ts';
import { InterviewsPage } from './features/interviews/interviews.page.ts';
import { InterviewsShellPage } from './features/interviews/interviews-shell.page.ts';
import { OnboardingPage } from './features/onboarding/onboarding.page.ts';
import { TabsPage } from './features/tabs/tabs.page.ts';

export const routes: Routes = [
  {
    path: 'onboarding',
    canActivate: [redirectIfOnboarded],
    component: OnboardingPage,
  },
  {
    path: '',
    canActivate: [requireOnboardingComplete],
    component: TabsPage,
    children: [
      {
        path: '',
        component: DashboardShellPage,
        children: [{ path: '', component: DashboardPage }],
      },
      {
        path: 'postulaciones',
        component: ApplicationsShellPage,
        children: [
          { path: '', component: ApplicationsPage },
          { path: 'nueva', component: ApplicationFormPage },
          { path: ':id', component: ApplicationDetailPage },
          { path: ':id/editar', component: ApplicationFormPage },
        ],
      },
      {
        path: 'agenda',
        component: InterviewsShellPage,
        children: [
          { path: '', component: InterviewsPage },
          { path: 'nueva', component: InterviewFormPage },
          { path: ':id/editar', component: InterviewFormPage },
        ],
      },
      { path: 'estadisticas', component: AnalyticsPage },
    ],
  },
];
