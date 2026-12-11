import { Component } from '@angular/core';
import { FeatureStubPage } from '../../shared/components/feature-stub.page.ts';

@Component({
  selector: 'app-interviews-page',
  imports: [FeatureStubPage],
  template: `
    <app-feature-stub
      title="Agenda"
      description="Entrevistas ordenadas por fecha. Las notificaciones locales se cablean más adelante."
    />
  `,
  host: { style: 'flex: 1' },
})
export class InterviewsPage {}
