import { Component } from '@angular/core';
import { FeatureStubPage } from '../../shared/components/feature-stub.page.ts';

@Component({
  selector: 'app-analytics-page',
  imports: [FeatureStubPage],
  template: `
    <app-feature-stub
      title="Estadísticas"
      description="Totales reales desde SQLite: activas, entrevistas, ofertas y evolución."
    />
  `,
  host: { style: 'flex: 1' },
})
export class AnalyticsPage {}
