import { Component, inject, input, OnInit, signal } from '@angular/core';
import { KeyboardAvoidingView, ScrollView, View } from '@ng-native/components';
import { Dialogs } from '@ng-native/device';
import { NativeHeader, NativeNavigation, TabSafeAreaView } from '@ng-native/router';
import { ApplicationRepository } from '../../core/repositories/application.repository.ts';
import { JobSearchStore } from '../../core/services/job-search.store.ts';
import { GoogleCalendarService } from '../../core/services/google-calendar.service.ts';
import { MailtoService } from '../../core/services/mailto.service.ts';
import { WhatsAppShareService } from '../../core/services/whatsapp-share.service.ts';
import type {
  InterviewInput,
  InterviewModality,
  InterviewType,
} from '../../shared/models/interview.ts';
import {
  interviewModalityLabels,
  interviewTypeLabels,
} from '../../shared/models/interview.ts';
import {
  reminderPresetChoices,
  snapReminderPreset,
} from '../../shared/models/reminder-presets.ts';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiCalendarButton } from '../../shared/components/ui-calendar-button.ts';
import { UiChoiceRow, type UiChoice } from '../../shared/components/ui-choice-row.ts';
import { UiDateField } from '../../shared/components/ui-date-field.ts';
import { UiFeedback } from '../../shared/components/ui-feedback.ts';
import { UiMailButton } from '../../shared/components/ui-mail-button.ts';
import { UiTextField } from '../../shared/components/ui-text-field.ts';
import { UiWhatsAppShareButton } from '../../shared/components/ui-whatsapp-share-button.ts';
import {
  defaultFriendlyInterviewSlot,
  parseFriendlyDateTime,
  toFriendlyDateTime,
} from '../../shared/utils/datetime.ts';
import { buildInterviewMailDraft } from '../../shared/utils/mailto.ts';
import {
  hasErrors,
  validateInterview,
} from '../../shared/utils/validation.ts';
import { buildInterviewWhatsAppMessage } from '../../shared/utils/whatsapp-share.ts';

@Component({
  selector: 'app-interview-form-page',
  imports: [
    NativeHeader,
    KeyboardAvoidingView,
    ScrollView,
    TabSafeAreaView,
    UiButton,
    UiCalendarButton,
    UiChoiceRow,
    UiDateField,
    UiFeedback,
    UiMailButton,
    UiTextField,
    UiWhatsAppShareButton,
    View,
  ],
  template: `
    <native-header [title]="id() ? 'Editar entrevista' : 'Nueva entrevista'" />
    <tab-safe-area-view class="screen" [edges]="['bottom']">
      <keyboard-avoiding-view class="screen" behavior="padding">
      <scroll-view class="scroll" keyboardShouldPersistTaps="handled">
        <view class="body">
          @if (appChoices().length === 0) {
            <ui-feedback
              kind="empty"
              title="Necesitás una postulación"
              message="Creá una postulación antes de agendar una entrevista."
            />
            <ui-button
              label="Ir a postulaciones"
              variant="primary"
              (pressed)="nav.push(['/postulaciones', 'nueva'])"
            />
          } @else {
            <ui-choice-row
              label="Postulación"
              layout="scroll"
              [options]="appChoices()"
              [(value)]="applicationId"
            />
            <ui-date-field
              label="Fecha y hora"
              mode="datetime"
              [(value)]="scheduledAt"
              [error]="errors()['scheduledAt'] ?? ''"
              hint="Tocá para elegir fecha y después la hora (reloj del sistema)."
              placeholder="Elegí fecha y hora"
            />
            <ui-choice-row label="Tipo" [options]="typeOptions" [(value)]="interviewType" />
            <ui-choice-row label="Modalidad" [options]="modalityOptions" [(value)]="modality" />
            <ui-text-field
              label="Link de la reunión"
              [(value)]="meetingUrl"
              [error]="errors()['meetingUrl'] ?? ''"
              hint="Opcional. Tiene que empezar con https://"
              keyboardType="url"
            />
            <ui-choice-row
              label="Recordatorio"
              layout="grid"
              [options]="reminderOptions"
              [(value)]="reminderMinutes"
            />
            <ui-text-field
              label="Notas"
              [(value)]="notes"
              [error]="errors()['notes'] ?? ''"
              hint="Opcional"
            />

            @if (store.error()) {
              <ui-feedback kind="error" title="Error" [message]="store.error()!" />
            }
            @if (store.success()) {
              <ui-feedback kind="success" title="Listo" [message]="store.success()!" />
            }

            @if (id()) {
              <ui-whatsapp-share-button
                accessibilityLabel="Compartir esta entrevista por WhatsApp"
                (pressed)="shareWhatsApp()"
              />
              @if (shareNote()) {
                <ui-feedback kind="empty" title="WhatsApp" [message]="shareNote()!" />
              }
              <ui-calendar-button
                accessibilityLabel="Agregar esta entrevista a Google Calendar"
                (pressed)="addToGoogleCalendar()"
              />
              @if (calendarNote()) {
                <ui-feedback kind="empty" title="Google Calendar" [message]="calendarNote()!" />
              }
              <ui-mail-button
                accessibilityLabel="Enviar por correo el resumen de esta entrevista"
                (pressed)="sendMail()"
              />
              @if (mailNote()) {
                <ui-feedback kind="empty" title="Correo" [message]="mailNote()!" />
              }
            }

            <ui-button
              [label]="saving() ? 'Guardando…' : 'Guardar'"
              variant="primary"
              [disabled]="saving()"
              (pressed)="save()"
            />
            @if (id()) {
              <ui-button label="Eliminar" variant="destructive" (pressed)="remove()" />
            }
            <ui-button label="Cancelar" variant="ghost" (pressed)="nav.back()" />
          }
        </view>
      </scroll-view>
      </keyboard-avoiding-view>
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
      padding: 16px 16px 40px;
    }
  `,
  host: { style: 'flex: 1' },
})
export class InterviewFormPage implements OnInit {
  readonly id = input<string | undefined>(undefined);
  readonly applicationIdFromQuery = input<string | undefined>(undefined, {
    alias: 'applicationId',
  });

  protected readonly store = inject(JobSearchStore);
  protected readonly nav = inject(NativeNavigation);
  private readonly applicationsRepo = inject(ApplicationRepository);
  private readonly dialogs = inject(Dialogs);
  private readonly whatsapp = inject(WhatsAppShareService);
  private readonly calendar = inject(GoogleCalendarService);
  private readonly mailto = inject(MailtoService);

  protected readonly applicationId = signal('');
  protected readonly scheduledAt = signal('');
  protected readonly interviewType = signal('rrhh');
  protected readonly modality = signal('remote');
  protected readonly meetingUrl = signal('');
  protected readonly reminderMinutes = signal('60');
  protected readonly notes = signal('');
  protected readonly errors = signal<Record<string, string>>({});
  protected readonly saving = signal(false);
  protected readonly shareNote = signal<string | null>(null);
  protected readonly calendarNote = signal<string | null>(null);
  protected readonly mailNote = signal<string | null>(null);
  protected readonly appChoices = signal<UiChoice[]>([]);
  protected readonly typeOptions = [
    { value: 'rrhh', label: 'RRHH' },
    { value: 'tecnica', label: 'Técnica' },
    { value: 'equipo', label: 'Equipo' },
    { value: 'final', label: 'Final' },
    { value: 'otra', label: 'Otra' },
  ];

  protected readonly modalityOptions = [
    { value: 'remote', label: 'Remota' },
    { value: 'hybrid', label: 'Híbrida' },
    { value: 'onsite', label: 'Presencial' },
    { value: 'phone', label: 'Teléfono' },
  ];

  protected readonly reminderOptions = reminderPresetChoices;

  async ngOnInit(): Promise<void> {
    this.store.clearFeedback();
    const apps = await this.applicationsRepo.list({ includeArchived: false });
    const choices = apps.map((a) => ({
      value: a.id,
      label: `${a.company} — ${a.position}`,
    }));
    this.appChoices.set(choices);

    const fromQuery = this.applicationIdFromQuery();
    if (fromQuery) {
      this.applicationId.set(fromQuery);
    } else if (choices[0]) {
      this.applicationId.set(choices[0].value);
    }

    const id = this.id();
    if (!id) {
      this.scheduledAt.set(defaultFriendlyInterviewSlot());
      return;
    }
    const interview = await this.store.getInterview(id);
    if (!interview) {
      return;
    }
    this.applicationId.set(interview.applicationId);
    this.scheduledAt.set(toFriendlyDateTime(interview.scheduledAt));
    this.interviewType.set(interview.interviewType);
    this.modality.set(interview.modality);
    this.meetingUrl.set(interview.meetingUrl ?? '');
    this.reminderMinutes.set(snapReminderPreset(interview.reminderMinutes));
    this.notes.set(interview.notes ?? '');
  }

  protected async shareWhatsApp(): Promise<void> {
    this.shareNote.set(null);
    const appId = this.applicationId();
    const app = appId ? await this.applicationsRepo.getById(appId) : null;
    const type = this.interviewType() as InterviewType;
    const modality = this.modality() as InterviewModality;
    const message = buildInterviewWhatsAppMessage({
      company: app?.company ?? '—',
      position: app?.position ?? '—',
      interviewTypeLabel: interviewTypeLabels[type] ?? type,
      modalityLabel: interviewModalityLabels[modality] ?? modality,
      scheduledAtFriendly: this.scheduledAt().trim() || '—',
    });
    await this.whatsapp.share(message);
    this.shareNote.set(this.whatsapp.lastResult());
  }

  protected async sendMail(): Promise<void> {
    this.mailNote.set(null);
    const appId = this.applicationId();
    const app = appId ? await this.applicationsRepo.getById(appId) : null;
    const type = this.interviewType() as InterviewType;
    const modality = this.modality() as InterviewModality;
    const draft = buildInterviewMailDraft({
      company: app?.company ?? '—',
      position: app?.position ?? '—',
      interviewTypeLabel: interviewTypeLabels[type] ?? type,
      modalityLabel: interviewModalityLabels[modality] ?? modality,
      scheduledAtFriendly: this.scheduledAt().trim() || '—',
    });
    await this.mailto.openDraft(draft);
    this.mailNote.set(this.mailto.lastResult());
  }

  protected async addToGoogleCalendar(): Promise<void> {
    this.calendarNote.set(null);
    const iso = parseFriendlyDateTime(this.scheduledAt().trim());
    if (!iso) {
      this.calendarNote.set(
        'Elegí una fecha y hora válidas antes de agregar a Calendar.',
      );
      return;
    }
    const appId = this.applicationId();
    const app = appId ? await this.applicationsRepo.getById(appId) : null;
    const type = this.interviewType() as InterviewType;
    const modality = this.modality() as InterviewModality;
    const typeLabel = interviewTypeLabels[type] ?? type;
    const modalityLabel = interviewModalityLabels[modality] ?? modality;
    const start = new Date(iso);
    await this.calendar.openCreateEvent({
      title: `${typeLabel} · ${app?.company ?? 'POSTULA'}`,
      start,
      details: [
        `Puesto: ${app?.position ?? '—'}`,
        `Modalidad: ${modalityLabel}`,
        this.meetingUrl().trim() ? `Link: ${this.meetingUrl().trim()}` : null,
        this.notes().trim() ? `Notas: ${this.notes().trim()}` : null,
        'Creado desde POSTULA',
      ]
        .filter(Boolean)
        .join('\n'),
      location: this.meetingUrl().trim() || app?.location || undefined,
    });
    this.calendarNote.set(this.calendar.lastResult());
  }

  protected async save(): Promise<void> {
    const friendly = this.scheduledAt().trim();
    const fieldErrors = validateInterview({
      applicationId: this.applicationId(),
      interviewType: this.interviewType() as InterviewType,
      modality: this.modality() as InterviewModality,
      meetingUrl: this.meetingUrl() || null,
      notes: this.notes() || null,
      reminderMinutes: this.reminderMinutes().trim()
        ? Number(this.reminderMinutes())
        : null,
      scheduledAtFriendly: friendly,
    });
    this.errors.set(fieldErrors);
    if (hasErrors(fieldErrors)) {
      return;
    }

    const scheduledIso = parseFriendlyDateTime(friendly);
    if (!scheduledIso) {
      this.errors.set({
        ...fieldErrors,
        scheduledAt: 'Usá el formato DD/MM/AAAA HH:mm (ej. 20/03/2026 15:00).',
      });
      return;
    }

    const reminderRaw = this.reminderMinutes().trim();
    const input: InterviewInput = {
      applicationId: this.applicationId(),
      scheduledAt: scheduledIso,
      interviewType: this.interviewType() as InterviewType,
      modality: this.modality() as InterviewModality,
      meetingUrl: this.meetingUrl().trim() || null,
      notes: this.notes().trim() || null,
      reminderMinutes: reminderRaw ? Number(reminderRaw) : null,
    };

    this.saving.set(true);
    try {
      const id = this.id();
      const result = id
        ? await this.store.updateInterview(id, input)
        : await this.store.createInterview(input);
      if (result) {
        await this.nav.replace(['/agenda']);
      }
    } finally {
      this.saving.set(false);
    }
  }

  protected async remove(): Promise<void> {
    const id = this.id();
    if (!id) {
      return;
    }
    const ok = await this.dialogs.confirm('¿Eliminar entrevista?', {
      message: 'No se puede deshacer.',
      confirm: 'Eliminar',
      cancel: 'Cancelar',
      destructive: true,
    });
    if (!ok) {
      return;
    }
    if (await this.store.deleteInterview(id)) {
      await this.nav.replace(['/agenda']);
    }
  }
}
