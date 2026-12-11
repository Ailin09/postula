import { Component, inject, OnInit } from '@angular/core';
import { ScrollView, Text, View } from '@ng-native/components';
import { NativeHeader, TabSafeAreaView } from '@ng-native/router';
import { JobSearchStore } from '../../core/services/job-search.store.ts';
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
            description="Solo números reales de tu base local. Sin datos inventados."
          />

          <ui-button label="Actualizar" variant="secondary" (pressed)="store.refreshAll()" />

          @if (store.loading()) {
            <ui-feedback kind="loading" title="Calculando" />
          } @else if (store.error()) {
            <ui-feedback kind="error" title="Error" [message]="store.error()!" />
          } @else if (!store.analytics() || store.analytics()!.total === 0) {
            <ui-feedback
              kind="empty"
              title="No hay números todavía"
              message="Cuando cargues postulaciones, vas a ver totales, % de respuesta y evolución mensual."
            />
          } @else {
            <view class="grid">
              <view class="cell">
                <text class="value">{{ store.analytics()!.total }}</text>
                <text class="label">Total</text>
              </view>
              <view class="cell">
                <text class="value">{{ store.analytics()!.active }}</text>
                <text class="label">Activas</text>
              </view>
              <view class="cell">
                <text class="value">{{ store.analytics()!.interviews }}</text>
                <text class="label">En entrevista</text>
              </view>
              <view class="cell">
                <text class="value">{{ store.analytics()!.offers }}</text>
                <text class="label">Ofertas</text>
              </view>
              <view class="cell">
                <text class="value">{{ store.analytics()!.rejected }}</text>
                <text class="label">Rechazos</text>
              </view>
              <view class="cell">
                <text class="value">
                  {{
                    store.analytics()!.responseRate == null
                      ? '—'
                      : store.analytics()!.responseRate + '%'
                  }}
                </text>
                <text class="label">% respuesta</text>
              </view>
            </view>

            <ui-section-title label="Evolución mensual" />
            @if (store.analytics()!.monthly.length === 0) {
              <text class="muted">Sin puntos mensuales todavía.</text>
            } @else {
              @for (point of store.analytics()!.monthly; track point.month) {
                <text class="muted">{{ point.month }}: {{ point.count }}</text>
              }
            }
          }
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
    .grid {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 10px;
    }
    .cell {
      width: 47%;
      min-height: 80px;
      padding: 14px;
      border-radius: 12px;
      background-color: var(--postula-surface, #292b30);
      border-width: 1px;
      border-color: var(--postula-border, #45474b);
      gap: 4px;
    }
    .value {
      color: var(--postula-text, #f6f1e8);
      font-size: 22px;
      font-weight: 700;
    }
    .label {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 14px;
    }
    .muted {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 16px;
    }
  `,
  host: { style: 'flex: 1' },
})
export class AnalyticsPage implements OnInit {
  protected readonly store = inject(JobSearchStore);

  ngOnInit(): void {
    void this.store.refreshAll();
  }
}
