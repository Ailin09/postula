import { Component, inject, OnInit } from '@angular/core';
import { ScrollView, View } from '@ng-native/components';
import { NativeHeader, NativeNavigation, TabSafeAreaView } from '@ng-native/router';
import { JobSearchStore } from '../../core/services/job-search.store.ts';
import { staggerDelay } from '../../core/theme/motion.ts';
import {
  interviewModalityLabels,
  interviewTypeLabels,
} from '../../shared/models/interview.ts';
import { formatReminderLabel } from '../../shared/models/reminder-presets.ts';
import { UiAssistantLoading } from '../../shared/components/ui-assistant-loading.ts';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiCard } from '../../shared/components/ui-card.ts';
import { UiEnter } from '../../shared/components/ui-enter.ts';
import { UiFeedback } from '../../shared/components/ui-feedback.ts';
import { UiPageHeader } from '../../shared/components/ui-page-header.ts';
import { UiSectionTitle } from '../../shared/components/ui-section-title.ts';
import { formatDateTime } from '../../shared/utils/format.ts';

@Component({
  selector: 'app-interviews-page',
  imports: [
    NativeHeader,
    ScrollView,
    TabSafeAreaView,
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
    <native-header title="Agenda" />
    <tab-safe-area-view class="screen" [edges]="['bottom']">
      <scroll-view class="scroll">
        <view class="body">
          <ui-enter>
            <ui-page-header
              title="Agenda"
              description="Entrevistas por fecha, con avisos claros."
            />
          </ui-enter>

          <ui-button
            label="Nueva entrevista"
            variant="primary"
            (pressed)="nav.push(['/agenda', 'nueva'])"
          />

          @if (store.loading()) {
            <ui-assistant-loading
              title="Cargando agenda"
              message="Un momento, estoy armando tus entrevistas…"
            />
          } @else if (store.error()) {
            <ui-feedback kind="error" title="Error" [message]="store.error()!" />
          } @else {
            <ui-section-title label="Próximas" />
            @if (store.upcomingInterviews().length === 0) {
              <ui-feedback
                kind="empty"
                title="No hay entrevistas próximas"
                message="Agendá una vinculada a una postulación existente."
              />
            } @else {
              @for (item of store.upcomingInterviews(); track item.id; let i = $index) {
                <ui-enter [delayMs]="stagger(i)">
                  <ui-card
                    [interactive]="true"
                    [title]="
                      interviewTypeLabels[item.interviewType] +
                      ' · ' +
                      interviewModalityLabels[item.modality]
                    "
                    [meta]="formatDateTime(item.scheduledAt)"
                    [accent]="formatReminderLabel(item.reminderMinutes)"
                    [accessibilityLabel]="
                      interviewTypeLabels[item.interviewType] +
                      ' el ' +
                      formatDateTime(item.scheduledAt)
                    "
                    (pressed)="nav.push(['/agenda', item.id, 'editar'])"
                  />
                </ui-enter>
              }
            }

            <ui-section-title label="Todas" />
            @for (item of store.interviews(); track item.id; let i = $index) {
              <ui-enter [delayMs]="stagger(i)">
                <ui-card
                  [interactive]="true"
                  [title]="interviewTypeLabels[item.interviewType]"
                  [meta]="formatDateTime(item.scheduledAt)"
                  [accent]="formatReminderLabel(item.reminderMinutes)"
                  (pressed)="nav.push(['/agenda', item.id, 'editar'])"
                />
              </ui-enter>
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
      gap: 16px;
      padding: 20px 18px 48px;
    }
  `,
  host: { style: 'flex: 1' },
})
export class InterviewsPage implements OnInit {
  protected readonly store = inject(JobSearchStore);
  protected readonly nav = inject(NativeNavigation);
  protected readonly formatDateTime = formatDateTime;
  protected readonly formatReminderLabel = formatReminderLabel;

  protected stagger(index: number): number {
    return staggerDelay(index);
  }
  protected readonly interviewTypeLabels = interviewTypeLabels;
  protected readonly interviewModalityLabels = interviewModalityLabels;

  ngOnInit(): void {
    void this.store.refreshAll();
  }
}
