import { Component, inject, OnInit, signal } from '@angular/core';
import { ScrollView, Text, View } from '@ng-native/components';
import { NativeHeader, NativeNavigation, TabSafeAreaView } from '@ng-native/router';
import { JobSearchStore } from '../../core/services/job-search.store.ts';
import type { ApplicationStatus } from '../../shared/models/application-status.ts';
import { allApplicationStatuses } from '../../shared/models/status-meta.ts';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiCard } from '../../shared/components/ui-card.ts';
import { UiChoiceRow } from '../../shared/components/ui-choice-row.ts';
import { UiFeedback } from '../../shared/components/ui-feedback.ts';
import { UiPageHeader } from '../../shared/components/ui-page-header.ts';
import { UiSectionTitle } from '../../shared/components/ui-section-title.ts';
import { UiStatusChip } from '../../shared/components/ui-status-chip.ts';
import { UiTextField } from '../../shared/components/ui-text-field.ts';
import { statusMeta } from '../../shared/models/status-meta.ts';

@Component({
  selector: 'app-applications-page',
  imports: [
    NativeHeader,
    ScrollView,
    TabSafeAreaView,
    Text,
    UiButton,
    UiCard,
    UiChoiceRow,
    UiFeedback,
    UiPageHeader,
    UiSectionTitle,
    UiStatusChip,
    UiTextField,
    View,
  ],
  template: `
    <native-header title="Postulaciones" />
    <tab-safe-area-view class="screen" [edges]="['bottom']">
      <scroll-view class="scroll" keyboardShouldPersistTaps="handled">
        <view class="body">
          <ui-page-header
            title="Postulaciones"
            description="Buscá, filtrá y abrí cada oportunidad."
          />

          <ui-button
            label="Nueva postulación"
            variant="primary"
            (pressed)="nav.push(['/postulaciones', 'nueva'])"
          />

          <ui-text-field
            label="Buscar"
            placeholder="Empresa o puesto"
            hint="Filtra por empresa o puesto."
            [(value)]="query"
            (blurred)="applyQuery()"
          />

          <ui-choice-row
            label="Estado"
            layout="scroll"
            [options]="statusOptions"
            [(value)]="statusFilter"
          />
          <ui-button label="Aplicar filtro" variant="secondary" (pressed)="applyStatus()" />

          @if (store.loading()) {
            <ui-feedback kind="loading" title="Cargando postulaciones" />
          } @else if (store.error()) {
            <ui-feedback kind="error" title="Error" [message]="store.error()!" />
          } @else if (store.applications().length === 0) {
            <ui-feedback
              kind="empty"
              title="No hay postulaciones"
              message="Probá otro filtro o creá una nueva."
            />
          } @else {
            <ui-section-title [label]="store.applications().length + ' resultados'" />
            @for (app of store.applications(); track app.id) {
              <ui-card
                [interactive]="true"
                [accessibilityLabel]="app.company + ', ' + app.position + ', ' + labelOf(app.status)"
                (pressed)="nav.push(['/postulaciones', app.id])"
              >
                <text class="company">{{ app.company }}</text>
                <text class="role">{{ app.position }}</text>
                <ui-status-chip [status]="app.status" />
                @if (app.isDemo) {
                  <text class="demo">Demo — eliminable</text>
                }
                @if (app.archived) {
                  <text class="demo">Archivada</text>
                }
              </ui-card>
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
      padding: 16px 16px 40px;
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
    .demo {
      color: var(--postula-accent, #f2a04a);
      font-size: 13px;
      font-weight: 700;
    }
  `,
  host: { style: 'flex: 1' },
})
export class ApplicationsPage implements OnInit {
  protected readonly store = inject(JobSearchStore);
  protected readonly nav = inject(NativeNavigation);
  protected readonly query = signal('');
  protected readonly statusFilter = signal('all');

  protected readonly statusOptions = [
    { value: 'all', label: 'Todas' },
    ...allApplicationStatuses.map((s) => ({
      value: s,
      label: statusMeta(s).label,
    })),
  ];

  protected readonly labelOf = (s: ApplicationStatus) => statusMeta(s).label;

  ngOnInit(): void {
    this.query.set(this.store.filters().query ?? '');
    this.statusFilter.set(this.store.filters().status ?? 'all');
    void this.store.refreshApplications();
  }

  protected applyQuery(): void {
    void this.store.setFilters({ query: this.query() });
  }

  protected applyStatus(): void {
    const value = this.statusFilter();
    void this.store.setFilters({
      status: value === 'all' ? 'all' : (value as ApplicationStatus),
    });
  }
}
