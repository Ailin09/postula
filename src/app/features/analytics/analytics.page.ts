import { Component, signal } from '@angular/core';
import { ScrollView, Text, View } from '@ng-native/components';
import { NativeHeader, TabSafeAreaView } from '@ng-native/router';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiFeedback } from '../../shared/components/ui-feedback.ts';
import { UiPageHeader } from '../../shared/components/ui-page-header.ts';
import { UiSectionTitle } from '../../shared/components/ui-section-title.ts';

@Component({
  selector: 'app-analytics-page',
  imports: [
    NativeHeader,
    ScrollView,
    TabSafeAreaView,
    Text,
    UiButton,
    UiFeedback,
    UiPageHeader,
    UiSectionTitle,
    View,
  ],
  template: `
    <native-header title="Estadísticas" />
    <tab-safe-area-view class="screen" [edges]="['bottom']">
      <scroll-view class="scroll">
        <view class="body">
          <ui-page-header
            title="Estadísticas"
            description="Totales reales vendrán de SQLite. Acá se muestran patrones de error y éxito."
          />

          <ui-section-title label="Sin datos" />
          <ui-feedback
            kind="empty"
            title="No hay números todavía"
            message="Cuando haya postulaciones, vas a ver totales, % de respuesta y evolución mensual."
          />

          <ui-section-title label="Error / éxito" />
          <ui-button
            label="Simular error"
            variant="secondary"
            (pressed)="mode.set('error')"
          />
          <ui-button
            label="Simular éxito"
            variant="primary"
            (pressed)="mode.set('success')"
          />
          <ui-button
            label="Limpiar demo"
            variant="destructive"
            (pressed)="mode.set('none')"
          />

          @if (mode() === 'error') {
            <ui-feedback
              kind="error"
              title="No se pudieron calcular las estadísticas"
              message="Revisá la conexión o volvé a intentar. Este mensaje es descriptivo a propósito."
            />
          }
          @if (mode() === 'success') {
            <ui-feedback
              kind="success"
              title="Estadísticas actualizadas"
              message="Feedback de éxito accesible: no depende solo del color."
            />
          }

          <text class="note">Sin datos ficticios mezclados con reales.</text>
        </view>
      </scroll-view>
    </tab-safe-area-view>
  `,
  styles: `
    :host {
      flex: 1;
      background-color: var(--postula-bg, #17191d);
    }
    .screen,
    .scroll {
      flex: 1;
      background-color: var(--postula-bg, #17191d);
    }
    .body {
      gap: 14px;
      padding: 20px 20px 32px;
    }
    .note {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 14px;
    }
  `,
  host: { style: 'flex: 1' },
})
export class AnalyticsPage {
  protected readonly mode = signal<'none' | 'error' | 'success'>('none');
}
