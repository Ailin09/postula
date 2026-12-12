import { Component, inject, OnInit } from '@angular/core';
import { ScrollView, Text, View } from '@ng-native/components';
import { NativeHeader, NativeNavigation, TabSafeAreaView } from '@ng-native/router';
import { JobSearchStore } from '../../core/services/job-search.store.ts';
import {
  interviewModalityLabels,
  interviewTypeLabels,
} from '../../shared/models/interview.ts';
import { formatReminderLabel } from '../../shared/models/reminder-presets.ts';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiCard } from '../../shared/components/ui-card.ts';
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
    Text,
    UiButton,
    UiCard,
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
          <ui-page-header
            title="Agenda"
            description="Entrevistas por fecha, con avisos claros."
          />

          <ui-button
            label="Nueva entrevista"
            variant="primary"
            (pressed)="nav.push(['/agenda', 'nueva'])"
          />

          @if (store.loading()) {
            <ui-feedback kind="loading" title="Cargando agenda" />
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
              @for (item of store.upcomingInterviews(); track item.id) {
                <ui-card
                  [interactive]="true"
                  [accessibilityLabel]="
                    interviewTypeLabels[item.interviewType] +
                    ' el ' +
                    formatDateTime(item.scheduledAt)
                  "
                  (pressed)="nav.push(['/agenda', item.id, 'editar'])"
                >
                  <text class="title"
                    >{{ interviewTypeLabels[item.interviewType] }} ·
                    {{ interviewModalityLabels[item.modality] }}</text
                  >
                  <text class="meta">{{ formatDateTime(item.scheduledAt) }}</text>
                  <text class="accent">{{
                    formatReminderLabel(item.reminderMinutes)
                  }}</text>
                </ui-card>
              }
            }

            <ui-section-title label="Todas" />
            @for (item of store.interviews(); track item.id) {
              <ui-card
                [interactive]="true"
                (pressed)="nav.push(['/agenda', item.id, 'editar'])"
              >
                <text class="title">{{ interviewTypeLabels[item.interviewType] }}</text>
                <text class="meta">{{ formatDateTime(item.scheduledAt) }}</text>
                <text class="accent">{{
                  formatReminderLabel(item.reminderMinutes)
                }}</text>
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
    .title {
      color: var(--postula-text, #f6f1e8);
      font-size: 16px;
      font-weight: 700;
    }
    .meta {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 14px;
    }
    .accent {
      color: var(--postula-accent, #f2a04a);
      font-size: 13px;
      font-weight: 600;
    }
  `,
  host: { style: 'flex: 1' },
})
export class InterviewsPage implements OnInit {
  protected readonly store = inject(JobSearchStore);
  protected readonly nav = inject(NativeNavigation);
  protected readonly formatDateTime = formatDateTime;
  protected readonly formatReminderLabel = formatReminderLabel;
  protected readonly interviewTypeLabels = interviewTypeLabels;
  protected readonly interviewModalityLabels = interviewModalityLabels;

  ngOnInit(): void {
    void this.store.refreshAll();
  }
}
