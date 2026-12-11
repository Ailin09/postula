import { Component, signal } from '@angular/core';
import { ScrollView, Text, View } from '@ng-native/components';
import { NativeHeader, TabSafeAreaView } from '@ng-native/router';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiFeedback } from '../../shared/components/ui-feedback.ts';
import { UiPageHeader } from '../../shared/components/ui-page-header.ts';
import { UiSectionTitle } from '../../shared/components/ui-section-title.ts';

@Component({
  selector: 'app-dashboard-page',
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
    <native-header title="Inicio" />
    <tab-safe-area-view class="screen" [edges]="['bottom']">
      <scroll-view class="scroll">
        <view class="body">
          <ui-page-header
            title="Inicio"
            description="Resumen de tu búsqueda. Los datos reales llegan con la persistencia."
          />

          <ui-section-title label="Estado vacío" />
          <ui-feedback
            kind="empty"
            title="Todavía no hay postulaciones"
            message="Cuando agregues la primera, acá vas a ver activas, entrevistas y recordatorios."
          />

          <ui-section-title label="Acciones" />
          <ui-button
            label="+ Nueva postulación"
            variant="primary"
            accessibilityLabel="Crear nueva postulación"
            (pressed)="saved.set(true)"
          />
          <ui-button
            label="Ver todas"
            variant="secondary"
            (pressed)="saved.set(false)"
          />

          @if (saved()) {
            <ui-section-title label="Feedback" />
            <ui-feedback
              kind="success"
              title="Listo"
              message="Demo de confirmación al guardar. El CRUD real viene después."
            />
          }

          <text class="note">Demostración del design system — sin CRUD todavía.</text>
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
      margin-top: 8px;
    }
  `,
  host: { style: 'flex: 1' },
})
export class DashboardPage {
  protected readonly saved = signal(false);
}
