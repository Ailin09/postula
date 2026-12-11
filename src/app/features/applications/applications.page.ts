import { Component } from '@angular/core';
import { FeatureStubPage } from '../../shared/components/feature-stub.page.ts';

@Component({
  selector: 'app-applications-page',
  imports: [FeatureStubPage],
  template: `
    <app-feature-stub
      title="Postulaciones"
      description="Lista y seguimiento de tus postulaciones. El CRUD llega en la fase de features."
    />
  `,
  host: { style: 'flex: 1' },
})
export class ApplicationsPage {}
