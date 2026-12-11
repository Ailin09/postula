import { Component } from '@angular/core';
import { FeatureStubPage } from '../../shared/components/feature-stub.page.ts';

@Component({
  selector: 'app-dashboard-page',
  imports: [FeatureStubPage],
  template: `
    <app-feature-stub
      title="Inicio"
      description="Acá vas a ver el resumen de tu búsqueda: activas, entrevistas próximas y recordatorios."
    />
  `,
  host: { style: 'flex: 1' },
})
export class DashboardPage {}
