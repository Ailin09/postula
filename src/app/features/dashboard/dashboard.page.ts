import { Component, inject, OnInit } from '@angular/core';
import { ScrollView, Text, View } from '@ng-native/components';
import { NativeHeader, NativeNavigation, TabSafeAreaView } from '@ng-native/router';
import { InterviewReminderService } from '../../core/services/interview-reminder.service.ts';
import { JobSearchStore } from '../../core/services/job-search.store.ts';
import { UiAssistantLoading } from '../../shared/components/ui-assistant-loading.ts';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiCard } from '../../shared/components/ui-card.ts';
import { UiEnter } from '../../shared/components/ui-enter.ts';
import { UiFeedback } from '../../shared/components/ui-feedback.ts';
import { UiPageHeader } from '../../shared/components/ui-page-header.ts';
import { UiSectionTitle } from '../../shared/components/ui-section-title.ts';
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
    UiAssistantLoading,
    UiButton,
    UiCard,
    UiEnter,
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
          <ui-enter>
            <ui-page-header
              [title]="greeting"
              description="Tu búsqueda laboral, bajo control."
            />
          </ui-enter>

          @if (store.loading()) {
            <ui-assistant-loading
              title="Cargando resumen"
              message="Un momento, estoy preparando tu inicio…"
            />
          } @else if (store.error()) {
            <ui-feedback kind="error" title="No se pudo cargar" [message]="store.error()!" />
            <ui-button label="Reintentar" variant="secondary" (pressed)="store.refreshAll()" />
          } @else {
            @if (store.success()) {
              <ui-feedback kind="success" title="Listo" [message]="store.success()!" />
            }

            <ui-enter [delayMs]="40">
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
            </ui-enter>

            <ui-enter [delayMs]="100">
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
            </ui-enter>

            <ui-enter [delayMs]="160">
              <ui-button
                label="Nueva postulación"
                variant="primary"
                accessibilityLabel="Crear nueva postulación"
                (pressed)="nav.push(['/postulaciones', 'nueva'])"
              />
            </ui-enter>

            <ui-section-title label="Próximas entrevistas" />
            @if (store.upcomingInterviews().length === 0) {
              <ui-feedback
                kind="empty"
                title="No hay entrevistas próximas"
                message="Cuando agendes una, va a aparecer acá."
              />
            } @else {
              @for (item of store.upcomingInterviews(); track item.id; let i = $index) {
                <ui-enter [delayMs]="stagger(i)">
                  <ui-card
                    [interactive]="true"
                    [title]="
                      typeLabel(item.interviewType) +
                      ' · ' +
                      modalityLabel(item.modality)
                    "
                    [meta]="formatDateTime(item.scheduledAt)"
                    [accent]="
                      item.reminderMinutes != null
                        ? formatReminderLabel(item.reminderMinutes)
                        : ''
                    "
                    [accessibilityLabel]="
                      'Abrir entrevista ' + typeLabel(item.interviewType)
                    "
                    (pressed)="nav.push(['/agenda', item.id, 'editar'])"
                  />
                </ui-enter>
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
              @for (item of store.pendingReminders(); track item.id; let i = $index) {
                <ui-enter [delayMs]="stagger(i)">
                  <ui-card
                    [interactive]="true"
                    [title]="typeLabel(item.interviewType)"
                    [meta]="formatDateTime(item.scheduledAt)"
                    [accent]="formatReminderLabel(item.reminderMinutes)"
                    [accessibilityLabel]="
                      'Editar aviso ' + formatDateTime(item.scheduledAt)
                    "
                    (pressed)="nav.push(['/agenda', item.id, 'editar'])"
                  />
                </ui-enter>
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
              @for (app of store.recentApplications(); track app.id; let i = $index) {
                <ui-enter [delayMs]="stagger(i)">
                  <ui-card
                    [interactive]="true"
                    [title]="app.company"
                    [meta]="app.position"
                    [status]="app.status"
                    [badge]="app.isDemo ? 'Demo' : ''"
                    [accessibilityLabel]="'Abrir ' + app.company + ', ' + app.position"
                    (pressed)="nav.push(['/postulaciones', app.id])"
                  />
                </ui-enter>
              }
            }

            <ui-section-title label="Probar notificaciones" />
            <ui-button
              label="Probar aviso en 15 s"
              variant="secondary"
              accessibilityLabel="Programar una notificación de prueba en quince segundos"
              (pressed)="testNotification()"
            />
            @if (reminders.lastMessage()) {
              <ui-feedback
                kind="empty"
                title="Estado del aviso"
                [message]="reminders.lastMessage()!"
              />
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
      border-radius: 12px;
      background-color: #292b30;
      border-width: 1px;
      border-color: #3a3c41;
      gap: 4px;
    }
    .stat-value {
      color: #f6f1e8;
      font-size: 24px;
      font-weight: 700;
    }
    .stat-label {
      color: #b8b5ae;
      font-size: 13px;
      font-weight: 500;
    }
    .reminders-strip {
      flex-direction: row;
      align-items: baseline;
      gap: 8px;
      min-height: 48px;
      padding: 14px 16px;
      border-radius: 12px;
      background-color: #34363c;
      border-width: 1px;
      border-color: #3a3c41;
    }
    .reminders-kicker {
      color: #f2a04a;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.6px;
    }
    .reminders-value {
      color: #f6f1e8;
      font-size: 20px;
      font-weight: 700;
    }
    .reminders-hint {
      color: #b8b5ae;
      font-size: 13px;
    }
  `,
  host: { style: 'flex: 1' },
})
export class DashboardPage implements OnInit {
  protected readonly store = inject(JobSearchStore);
  protected readonly nav = inject(NativeNavigation);
  protected readonly reminders = inject(InterviewReminderService);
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

  protected stagger(index: number): number {
    return Math.min(index, 8) * 75;
  }

  protected async testNotification(): Promise<void> {
    await this.reminders.scheduleSmokeTest(15);
  }
}
