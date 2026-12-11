import type { Routes } from '@angular/router';
import { AnalyticsPage } from './features/analytics/analytics.page.ts';
import { ApplicationsPage } from './features/applications/applications.page.ts';
import { DashboardPage } from './features/dashboard/dashboard.page.ts';
import { InterviewsPage } from './features/interviews/interviews.page.ts';
import { TabsPage } from './features/tabs/tabs.page.ts';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      { path: '', component: DashboardPage },
      { path: 'postulaciones', component: ApplicationsPage },
      { path: 'agenda', component: InterviewsPage },
      { path: 'estadisticas', component: AnalyticsPage },
    ],
  },
];
