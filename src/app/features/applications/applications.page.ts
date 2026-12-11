import { Component, computed, signal } from '@angular/core';
import { ScrollView, Text, View } from '@ng-native/components';
import { NativeHeader, TabSafeAreaView } from '@ng-native/router';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiCard } from '../../shared/components/ui-card.ts';
import { UiPageHeader } from '../../shared/components/ui-page-header.ts';
import { UiSectionTitle } from '../../shared/components/ui-section-title.ts';
import { UiStatusChip } from '../../shared/components/ui-status-chip.ts';
import { allApplicationStatuses } from '../../shared/models/status-meta.ts';

@Component({
  selector: 'app-applications-page',
  imports: [
    NativeHeader,
    ScrollView,
    TabSafeAreaView,
    Text,
    UiButton,
    UiCard,
    UiPageHeader,
    UiSectionTitle,
    UiStatusChip,
    View,
  ],
  template: `
    <native-header title="Postulaciones" />
    <tab-safe-area-view class="screen" [edges]="['bottom']">
      <scroll-view class="scroll">
        <view class="body">
          <ui-page-header
            title="Postulaciones"
            description="Chips de estado (etiqueta + color + ícono) y tarjetas solo para interacción."
          />

          <ui-section-title label="Estados" />
          <view class="chips">
            @for (status of statuses; track status) {
              <ui-status-chip [status]="status" />
            }
          </view>

          <ui-section-title label="Ejemplo de tarjeta" />
          <ui-card
            [interactive]="true"
            accessibilityLabel="Abrir detalle de ejemplo Acme, Product Designer"
            (pressed)="selected.set(!selected())"
          >
            <text class="company">Acme</text>
            <text class="role">Product Designer</text>
            <ui-status-chip [status]="demoStatus()" />
            <text class="meta">Toque para alternar el estado de demo</text>
          </ui-card>

          <ui-button
            label="Archivar (demo)"
            variant="destructive"
            accessibilityLabel="Archivar postulación de ejemplo"
            (pressed)="selected.set(false)"
          />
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
    .chips {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 8px;
    }
    .company {
      color: var(--postula-text, #f6f1e8);
      font-size: 17px;
      font-weight: 700;
    }
    .role {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 16px;
    }
    .meta {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 14px;
    }
  `,
  host: { style: 'flex: 1' },
})
export class ApplicationsPage {
  protected readonly statuses = allApplicationStatuses;
  protected readonly selected = signal(false);
  protected readonly demoStatus = computed(() =>
    this.selected() ? ('interview' as const) : ('applied' as const),
  );
}
