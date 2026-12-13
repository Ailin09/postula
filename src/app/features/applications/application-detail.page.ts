import { Component, inject, input, OnInit, signal } from '@angular/core';
import { ScrollView, Text, View } from '@ng-native/components';
import { Dialogs } from '@ng-native/device';
import { NativeHeader, NativeNavigation, TabSafeAreaView } from '@ng-native/router';
import { JobSearchStore } from '../../core/services/job-search.store.ts';
import { GoogleCalendarService } from '../../core/services/google-calendar.service.ts';
import { MailtoService } from '../../core/services/mailto.service.ts';
import { WhatsAppShareService } from '../../core/services/whatsapp-share.service.ts';
import type { ApplicationStatus } from '../../shared/models/application-status.ts';
import type {
  ApplicationStatusHistoryEntry,
  JobApplication,
} from '../../shared/models/job-application.ts';
import type { Interview } from '../../shared/models/interview.ts';
import { allApplicationStatuses, statusMeta } from '../../shared/models/status-meta.ts';
import {
  interviewModalityLabels,
  interviewTypeLabels,
} from '../../shared/models/interview.ts';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiCalendarButton } from '../../shared/components/ui-calendar-button.ts';
import { UiChoiceRow } from '../../shared/components/ui-choice-row.ts';
import { UiFeedback } from '../../shared/components/ui-feedback.ts';
import { UiMailButton } from '../../shared/components/ui-mail-button.ts';
import { UiSectionTitle } from '../../shared/components/ui-section-title.ts';
import { UiStatusChip } from '../../shared/components/ui-status-chip.ts';
import { UiWhatsAppShareButton } from '../../shared/components/ui-whatsapp-share-button.ts';
import { formatDateTime, workModeLabels } from '../../shared/utils/format.ts';
import { buildApplicationMailDraft } from '../../shared/utils/mailto.ts';
import { buildApplicationWhatsAppMessage } from '../../shared/utils/whatsapp-share.ts';

@Component({
  selector: 'app-application-detail-page',
  imports: [
    NativeHeader,
    ScrollView,
    TabSafeAreaView,
    Text,
    UiButton,
    UiCalendarButton,
    UiChoiceRow,
    UiFeedback,
    UiMailButton,
    UiSectionTitle,
    UiStatusChip,
    UiWhatsAppShareButton,
    View,
  ],
  template: `
    <native-header title="Detalle" />
    <tab-safe-area-view class="screen" [edges]="['bottom']">
      <scroll-view class="scroll">
        <view class="body">
          @if (loading()) {
            <ui-feedback kind="loading" title="Cargando detalle" />
          } @else if (!app()) {
            <ui-feedback kind="error" title="No encontrada" message="La postulación no existe o fue eliminada." />
          } @else {
            <text class="company">{{ app()!.company }}</text>
            <text class="role">{{ app()!.position }}</text>
            <ui-status-chip [status]="app()!.status" />
            @if (app()!.isDemo) {
              <text class="demo">Dato de demostración</text>
            }

            <ui-section-title label="Información" />
            <text class="meta">Modalidad: {{ workModeLabels[app()!.workMode] }}</text>
            <text class="meta">Ubicación: {{ app()!.location || '—' }}</text>
            <text class="meta"
              >Salario:
              {{
                app()!.salary != null
                  ? app()!.salary + ' ' + (app()!.currency || '')
                  : '—'
              }}</text
            >
            <text class="meta">URL: {{ app()!.jobUrl || '—' }}</text>
            <text class="meta">Postulada: {{ formatDateTime(app()!.appliedAt) }}</text>
            <text class="meta">Notas: {{ app()!.notes || '—' }}</text>

            <ui-section-title label="Compartir" />
            <ui-whatsapp-share-button
              accessibilityLabel="Compartir esta postulación por WhatsApp"
              (pressed)="shareWhatsApp()"
            />
            @if (shareNote()) {
              <ui-feedback kind="empty" title="WhatsApp" [message]="shareNote()!" />
            }
            <ui-mail-button
              accessibilityLabel="Enviar por correo el resumen de esta postulación"
              (pressed)="sendMail()"
            />
            @if (mailNote()) {
              <ui-feedback kind="empty" title="Correo" [message]="mailNote()!" />
            }

            <ui-section-title label="Cambiar estado" />
            <ui-choice-row
              label="Nuevo estado"
              layout="scroll"
              [options]="statusOptions"
              [(value)]="nextStatus"
            />
            <ui-button label="Guardar estado" variant="primary" (pressed)="saveStatus()" />

            <ui-section-title label="Historial de estados" />
            @if (history().length === 0) {
              <text class="meta">Sin historial.</text>
            } @else {
              @for (h of history(); track h.id) {
                <text class="meta"
                  >{{ statusMeta(h.status).label }} — {{ formatDateTime(h.changedAt)
                  }}{{ h.note ? ' · ' + h.note : '' }}</text
                >
              }
            }

            <ui-section-title label="Entrevistas" />
            @if (interviews().length === 0) {
              <text class="meta">Todavía no hay entrevistas vinculadas.</text>
            } @else {
              @for (i of interviews(); track i.id) {
                <view class="interview-block">
                  <text class="meta"
                    >{{ interviewTypeLabels[i.interviewType] }} · {{ formatDateTime(i.scheduledAt) }} ·
                    {{ interviewModalityLabels[i.modality] }}</text
                  >
                  <ui-calendar-button
                    [accessibilityLabel]="
                      'Agregar a Google Calendar la entrevista ' +
                      interviewTypeLabels[i.interviewType] +
                      ' del ' +
                      formatDateTime(i.scheduledAt)
                    "
                    (pressed)="addInterviewToCalendar(i)"
                  />
                </view>
              }
              @if (calendarNote()) {
                <ui-feedback kind="empty" title="Google Calendar" [message]="calendarNote()!" />
              }
            }
            <ui-button
              label="Agendar entrevista"
              variant="secondary"
              (pressed)="nav.push(['/agenda', 'nueva'], { queryParams: { applicationId: app()!.id } })"
            />

            @if (store.success()) {
              <ui-feedback kind="success" title="Listo" [message]="store.success()!" />
            }
            @if (store.error()) {
              <ui-feedback kind="error" title="Error" [message]="store.error()!" />
            }

            <ui-button label="Editar" variant="secondary" (pressed)="nav.push(['/postulaciones', app()!.id, 'editar'])" />
            <ui-button
              [label]="app()!.archived ? 'Restaurar' : 'Archivar'"
              variant="secondary"
              (pressed)="toggleArchive()"
            />
            <ui-button label="Eliminar" variant="destructive" (pressed)="remove()" />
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
      padding: 20px 18px 48px;
    }
    .company {
      color: var(--postula-text, #f6f1e8);
      font-size: 28px;
      font-weight: 700;
    }
    .role {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 17px;
    }
    .meta {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 16px;
      line-height: 22px;
    }
    .demo {
      color: var(--postula-accent, #f2a04a);
      font-size: 14px;
      font-weight: 700;
    }
    .interview-block {
      gap: 10px;
      margin-bottom: 4px;
    }
  `,
  host: { style: 'flex: 1' },
})
export class ApplicationDetailPage implements OnInit {
  readonly id = input.required<string>();

  protected readonly store = inject(JobSearchStore);
  protected readonly nav = inject(NativeNavigation);
  private readonly dialogs = inject(Dialogs);
  private readonly whatsapp = inject(WhatsAppShareService);
  private readonly calendar = inject(GoogleCalendarService);
  private readonly mailto = inject(MailtoService);

  protected readonly app = signal<JobApplication | null>(null);
  protected readonly history = signal<ApplicationStatusHistoryEntry[]>([]);
  protected readonly interviews = signal<Interview[]>([]);
  protected readonly loading = signal(true);
  protected readonly nextStatus = signal('applied');
  protected readonly shareNote = signal<string | null>(null);
  protected readonly calendarNote = signal<string | null>(null);
  protected readonly mailNote = signal<string | null>(null);

  protected readonly formatDateTime = formatDateTime;
  protected readonly workModeLabels = workModeLabels;
  protected readonly statusMeta = statusMeta;
  protected readonly interviewTypeLabels = interviewTypeLabels;
  protected readonly interviewModalityLabels = interviewModalityLabels;

  protected readonly statusOptions = allApplicationStatuses.map((s) => ({
    value: s,
    label: statusMeta(s).label,
  }));

  async ngOnInit(): Promise<void> {
    await this.reload();
  }

  private async reload(): Promise<void> {
    this.loading.set(true);
    try {
      const app = await this.store.getApplication(this.id());
      this.app.set(app);
      if (app) {
        this.nextStatus.set(app.status);
        this.history.set(await this.store.getHistory(app.id));
        this.interviews.set(await this.store.interviewsFor(app.id));
      }
    } finally {
      this.loading.set(false);
    }
  }

  protected async shareWhatsApp(): Promise<void> {
    const current = this.app();
    if (!current) {
      return;
    }
    this.shareNote.set(null);
    const message = buildApplicationWhatsAppMessage({
      company: current.company,
      position: current.position,
      statusLabel: statusMeta(current.status).label,
      appliedAtFriendly: formatDateTime(current.appliedAt),
    });
    await this.whatsapp.share(message);
    this.shareNote.set(this.whatsapp.lastResult());
  }

  protected async sendMail(): Promise<void> {
    const current = this.app();
    if (!current) {
      return;
    }
    this.mailNote.set(null);
    const draft = buildApplicationMailDraft({
      company: current.company,
      position: current.position,
      statusLabel: statusMeta(current.status).label,
      appliedAtFriendly: formatDateTime(current.appliedAt),
    });
    await this.mailto.openDraft(draft);
    this.mailNote.set(this.mailto.lastResult());
  }

  protected async addInterviewToCalendar(interview: Interview): Promise<void> {
    const current = this.app();
    if (!current) {
      return;
    }
    this.calendarNote.set(null);
    const start = new Date(interview.scheduledAt);
    const typeLabel = interviewTypeLabels[interview.interviewType];
    const modality = interviewModalityLabels[interview.modality];
    await this.calendar.openCreateEvent({
      title: `${typeLabel} · ${current.company}`,
      start,
      details: [
        `Puesto: ${current.position}`,
        `Modalidad: ${modality}`,
        interview.meetingUrl ? `Link: ${interview.meetingUrl}` : null,
        interview.notes ? `Notas: ${interview.notes}` : null,
        'Creado desde POSTULA',
      ]
        .filter(Boolean)
        .join('\n'),
      location: interview.meetingUrl ?? current.location ?? undefined,
    });
    this.calendarNote.set(this.calendar.lastResult());
  }

  protected async saveStatus(): Promise<void> {
    const updated = await this.store.changeStatus(
      this.id(),
      this.nextStatus() as ApplicationStatus,
    );
    if (updated) {
      await this.reload();
    }
  }

  protected async toggleArchive(): Promise<void> {
    const current = this.app();
    if (!current) {
      return;
    }
    if (await this.store.archiveApplication(current.id, !current.archived)) {
      await this.reload();
    }
  }

  protected async remove(): Promise<void> {
    const ok = await this.dialogs.confirm('¿Eliminar postulación?', {
      message: 'Esta acción no se puede deshacer. También se borran entrevistas vinculadas.',
      confirm: 'Eliminar',
      cancel: 'Cancelar',
      destructive: true,
    });
    if (!ok) {
      return;
    }
    if (await this.store.deleteApplication(this.id())) {
      await this.nav.replace(['/postulaciones']);
    }
  }
}
