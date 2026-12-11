import { Component, signal } from '@angular/core';
import { ScrollView, Text, View } from '@ng-native/components';
import { NativeHeader, TabSafeAreaView } from '@ng-native/router';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiFeedback } from '../../shared/components/ui-feedback.ts';
import { UiPageHeader } from '../../shared/components/ui-page-header.ts';
import { UiSectionTitle } from '../../shared/components/ui-section-title.ts';
import { UiTextField } from '../../shared/components/ui-text-field.ts';

@Component({
  selector: 'app-interviews-page',
  imports: [
    NativeHeader,
    ScrollView,
    TabSafeAreaView,
    Text,
    UiButton,
    UiFeedback,
    UiPageHeader,
    UiSectionTitle,
    UiTextField,
    View,
  ],
  template: `
    <native-header title="Agenda" />
    <tab-safe-area-view class="screen" [edges]="['bottom']">
      <scroll-view class="scroll" keyboardShouldPersistTaps="handled">
        <view class="body">
          <ui-page-header
            title="Agenda"
            description="Campos con etiqueta permanente y estado de carga. Las notificaciones llegan después."
          />

          <ui-section-title label="Formulario (demo)" />
          <ui-text-field
            label="Empresa"
            placeholder="Ej. Globant"
            hint="La etiqueta queda visible; el placeholder es solo ayuda."
            [(value)]="company"
          />
          <ui-text-field
            label="Tipo de entrevista"
            placeholder="RRHH, técnica…"
            [error]="typeError()"
            [(value)]="interviewType"
          />

          <ui-button
            label="Guardar borrador"
            variant="primary"
            (pressed)="validate()"
          />
          <ui-button
            label="Simular carga"
            variant="secondary"
            (pressed)="toggleLoading()"
          />

          @if (loading()) {
            <ui-section-title label="Cargando" />
            <ui-feedback
              kind="loading"
              title="Cargando agenda"
              message="Esto es un patrón de espera. No hay datos todavía."
            />
          }

          <text class="note">Los recordatorios locales se cablean en la fase nativa.</text>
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
export class InterviewsPage {
  protected readonly company = signal('');
  protected readonly interviewType = signal('');
  protected readonly typeError = signal('');
  protected readonly loading = signal(false);

  protected validate(): void {
    this.typeError.set(
      this.interviewType().trim()
        ? ''
        : 'Indicá el tipo de entrevista (por ejemplo RRHH o técnica).',
    );
  }

  protected toggleLoading(): void {
    this.loading.update((v) => !v);
  }
}
