import { Component, inject, OnInit } from '@angular/core';
import { ScrollView, Text, View } from '@ng-native/components';
import { NativeHeader, NativeNavigation, TabSafeAreaView } from '@ng-native/router';
import { InterviewReminderService } from '../../core/services/interview-reminder.service.ts';
import { JobSearchStore } from '../../core/services/job-search.store.ts';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiCard } from '../../shared/components/ui-card.ts';
import { UiFeedback } from '../../shared/components/ui-feedback.ts';
import { UiPageHeader } from '../../shared/components/ui-page-header.ts';
import { UiSectionTitle } from '../../shared/components/ui-section-title.ts';
import { UiStatusChip } from '../../shared/components/ui-status-chip.ts';
import { formatDateTime, greetingForNow } from '../../shared/utils/format.ts';
import { formatReminderLabel } from '../../shared/models/reminder-presets.ts';
import {
  interviewModalityLabels,
  interviewTypeLabels,
} from '../../shared/models/interview.ts';

@Component({
  selector: 'app-dashboard-page',
  imports: [
    NativeHeader,
    ScrollView,
    TabSafeAreaView,
    Text,
    UiButton,
    UiCard,
    UiFeedback,
    UiPageHeader,
    UiSectionTitle,
    UiStatusChip,
    View,
  ],
  template: `
    <native-header title="Inicio" />
    <tab-safe-area-view class="screen" [edges]="['bottom']">
      <scroll-view class="scroll">
        <view class="body">
          <ui-page-header
            [title]="greeting"
            description="Tu búsqueda laboral, bajo control."
          />

          @if (store.loading()) {
            <ui-feedback kind="loading" title="Cargando resumen" message="Un segundo…" />
          } @else if (store.error()) {
            <ui-feedback kind="error" title="No se pudo cargar" [message]="store.error()!" />
            <ui-button label="Reintentar" variant="secondary" (pressed)="store.refreshAll()" />
          } @else {
            @if (store.success()) {
              <ui-feedback kind="success" title="Listo" [message]="store.success()!" />
            }

            <view class="stats-row">
              <view class="stat">
                <text class="stat-value">{{ store.activeCount() }}</text>
                <text class="stat-label">Activas</text>
              </view>
              <view class="stat">
                <text class="stat-value">{{ store.upcomingInterviews().length }}</text>
                <text class="stat-label">Próximas</text>
              </view>
            </view>

            <view
              class="reminders-strip"
              accessibilityRole="text"
              [accessibilityLabel]="
                store.pendingReminders().length + ' avisos programados'
              "
            >
              <text class="reminders-kicker">Avisos</text>
              <text class="reminders-value">{{ store.pendingReminders().length }}</text>
              <text class="reminders-hint">programados</text>
            </view>

            <ui-button
              label="Nueva postulación"
              variant="primary"
              accessibilityLabel="Crear nueva postulación"
              (pressed)="nav.push(['/postulaciones', 'nueva'])"
            />

            <ui-section-title label="Próximas entrevistas" />
            @if (store.upcomingInterviews().length === 0) {
              <ui-feedback
                kind="empty"
                title="No hay entrevistas próximas"
                message="Cuando agendes una, va a aparecer acá."
              />
            } @else {
              @for (item of store.upcomingInterviews(); track item.id) {
                <ui-card
                  [interactive]="true"
                  [accessibilityLabel]="'Abrir entrevista ' + typeLabel(item.interviewType)"
                  (pressed)="nav.push(['/agenda', item.id, 'editar'])"
                >
                  <text class="card-title"
                    >{{ typeLabel(item.interviewType) }} ·
                    {{ modalityLabel(item.modality) }}</text
                  >
                  <text class="card-meta">{{ formatDateTime(item.scheduledAt) }}</text>
                  @if (item.reminderMinutes != null) {
                    <text class="card-accent">{{
                      formatReminderLabel(item.reminderMinutes)
                    }}</text>
                  }
                </ui-card>
              }
            }

            <ui-section-title label="Avisos" />
            @if (store.pendingReminders().length === 0) {
              <ui-feedback
                kind="empty"
                title="Sin avisos programados"
                message="Al agendar una entrevista, elegí cuándo recordarte."
              />
            } @else {
              @for (item of store.pendingReminders(); track item.id) {
                <ui-card
                  [interactive]="true"
                  [accessibilityLabel]="
                    'Editar aviso ' + formatDateTime(item.scheduledAt)
                  "
                  (pressed)="nav.push(['/agenda', item.id, 'editar'])"
                >
                  <text class="card-title">{{ typeLabel(item.interviewType) }}</text>
                  <text class="card-meta">{{ formatDateTime(item.scheduledAt) }}</text>
                  <text class="card-accent">{{
                    formatReminderLabel(item.reminderMinutes)
                  }}</text>
                </ui-card>
              }
            }

            <ui-section-title label="Recientes" />
            @if (store.recentApplications().length === 0) {
              <ui-feedback
                kind="empty"
                title="Todavía no hay postulaciones"
                message="Tocá “Nueva postulación” para cargar la primera."
              />
            } @else {
              @for (app of store.recentApplications(); track app.id) {
                <ui-card
                  [interactive]="true"
                  [accessibilityLabel]="'Abrir ' + app.company + ', ' + app.position"
                  (pressed)="nav.push(['/postulaciones', app.id])"
                >
                  <text class="card-title">{{ app.company }}</text>
                  <text class="card-meta">{{ app.position }}</text>
                  <ui-status-chip [status]="app.status" />
                  @if (app.isDemo) {
                    <text class="demo">Demo</text>
                  }
                </ui-card>
              }
            }

            <ui-button
              label="Eliminar datos demo"
              variant="ghost"
              accessibilityLabel="Eliminar datos de demostración"
              (pressed)="store.removeDemoData()"
            />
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
    .stats-row {
      flex-direction: row;
      gap: 10px;
    }
    .stat {
      flex: 1;
      min-height: 76px;
      padding: 14px;
      border-radius: 14px;
      background-color: var(--postula-surface, #292b30);
      border-width: 1px;
      border-color: var(--postula-border, #3a3c41);
      gap: 4px;
    }
    .stat-value {
      color: var(--postula-text, #f6f1e8);
      font-size: 24px;
      font-weight: 700;
    }
    .stat-label {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 13px;
      font-weight: 500;
    }
    .reminders-strip {
      flex-direction: row;
      align-items: baseline;
      gap: 8px;
      min-height: 48px;
      padding: 14px 16px;
      border-radius: 14px;
      background-color: var(--postula-surface-secondary, #34363c);
      border-width: 1px;
      border-color: var(--postula-border, #3a3c41);
    }
    .reminders-kicker {
      color: var(--postula-accent, #f2a04a);
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.6px;
    }
    .reminders-value {
      color: var(--postula-text, #f6f1e8);
      font-size: 20px;
      font-weight: 700;
    }
    .reminders-hint {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 13px;
    }
    .card-title {
      color: var(--postula-text, #f6f1e8);
      font-size: 16px;
      font-weight: 700;
    }
    .card-meta {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 14px;
    }
    .card-accent {
      color: var(--postula-accent, #f2a04a);
      font-size: 13px;
      font-weight: 600;
      margin-top: 2px;
    }
    .demo {
      color: var(--postula-accent, #f2a04a);
      font-size: 12px;
      font-weight: 700;
    }
  `,
  host: { style: 'flex: 1' },
})
export class DashboardPage implements OnInit {
  protected readonly store = inject(JobSearchStore);
  protected readonly nav = inject(NativeNavigation);
  private readonly reminders = inject(InterviewReminderService);
  protected readonly greeting = greetingForNow();
  protected readonly formatDateTime = formatDateTime;
  protected readonly formatReminderLabel = formatReminderLabel;
  protected readonly typeLabel = (t: keyof typeof interviewTypeLabels) =>
    interviewTypeLabels[t];
  protected readonly modalityLabel = (m: keyof typeof interviewModalityLabels) =>
    interviewModalityLabels[m];

  async ngOnInit(): Promise<void> {
    await this.store.refreshAll();
    await this.reminders.syncAll(this.store.interviews());
  }
}
