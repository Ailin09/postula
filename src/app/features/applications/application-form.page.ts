import { Component, inject, input, OnInit, signal } from '@angular/core';
import { KeyboardAvoidingView, ScrollView, View } from '@ng-native/components';
import { NativeHeader, NativeNavigation, TabSafeAreaView } from '@ng-native/router';
import { JobSearchStore } from '../../core/services/job-search.store.ts';
import type { ApplicationStatus, WorkMode } from '../../shared/models/application-status.ts';
import type { JobApplicationInput } from '../../shared/models/job-application.ts';
import { allApplicationStatuses, statusMeta } from '../../shared/models/status-meta.ts';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiChoiceRow } from '../../shared/components/ui-choice-row.ts';
import { UiDateField } from '../../shared/components/ui-date-field.ts';
import { UiFeedback } from '../../shared/components/ui-feedback.ts';
import { UiTextField } from '../../shared/components/ui-text-field.ts';
import { parseFriendlyDate, toFriendlyDate } from '../../shared/utils/datetime.ts';
import { normalizeSalary } from '../../shared/utils/patterns.ts';
import {
  hasErrors,
  validateJobApplication,
} from '../../shared/utils/validation.ts';

@Component({
  selector: 'app-application-form-page',
  imports: [
    NativeHeader,
    KeyboardAvoidingView,
    ScrollView,
    TabSafeAreaView,
    UiButton,
    UiChoiceRow,
    UiDateField,
    UiFeedback,
    UiTextField,
    View,
  ],
  template: `
    <native-header [title]="id() ? 'Editar postulación' : 'Nueva postulación'" />
    <tab-safe-area-view class="screen" [edges]="['bottom']">
      <keyboard-avoiding-view class="screen" behavior="padding">
      <scroll-view class="scroll" keyboardShouldPersistTaps="handled">
        <view class="body">
          @if (loadError()) {
            <ui-feedback kind="error" title="No se pudo abrir" [message]="loadError()!" />
          } @else {
            <ui-text-field
              label="Empresa"
              [(value)]="company"
              [error]="errors()['company'] ?? ''"
              hint="Nombre de la empresa"
            />
            <ui-text-field
              label="Puesto"
              [(value)]="position"
              [error]="errors()['position'] ?? ''"
              hint="Ej. Desarrollador/a frontend"
            />
            <ui-text-field
              label="Ubicación"
              [(value)]="location"
              [error]="errors()['location'] ?? ''"
              hint="Opcional. Ej. CABA, Remoto AR"
            />
            <ui-choice-row label="Modalidad" [options]="workModeOptions" [(value)]="workMode" />
            <ui-text-field
              label="Salario"
              [(value)]="salary"
              [error]="errors()['salary'] ?? ''"
              hint="Opcional. Solo números (ej. 1500000)"
              keyboardType="numeric"
            />
            <ui-text-field
              label="Moneda"
              [(value)]="currency"
              [error]="errors()['currency'] ?? ''"
              hint="3 letras. Ej. ARS, USD"
            />
            <ui-text-field
              label="URL del aviso"
              [(value)]="jobUrl"
              [error]="errors()['jobUrl'] ?? ''"
              hint="Opcional. Tiene que empezar con https://"
              keyboardType="url"
            />
            <ui-choice-row
              label="Estado"
              layout="scroll"
              [options]="statusOptions"
              [(value)]="status"
            />
            <ui-date-field
              label="Fecha de postulación"
              mode="date"
              [(value)]="appliedAt"
              [error]="errors()['appliedAt'] ?? ''"
              hint="Opcional. Abrí el calendario para elegir el día."
              placeholder="Elegí en el calendario"
            />
            <ui-text-field
              label="Notas"
              [(value)]="notes"
              [error]="errors()['notes'] ?? ''"
              hint="Opcional"
            />

            @if (store.error()) {
              <ui-feedback kind="error" title="No se pudo guardar" [message]="store.error()!" />
            }
            @if (store.success()) {
              <ui-feedback kind="success" title="Listo" [message]="store.success()!" />
            }

            <ui-button
              [label]="saving() ? 'Guardando…' : 'Guardar'"
              variant="primary"
              [disabled]="saving()"
              (pressed)="save()"
            />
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
export class ApplicationFormPage implements OnInit {
  readonly id = input<string | undefined>(undefined);

  private readonly store = inject(JobSearchStore);
  protected readonly nav = inject(NativeNavigation);

  protected readonly company = signal('');
  protected readonly position = signal('');
  protected readonly location = signal('');
  protected readonly workMode = signal('hybrid');
  protected readonly salary = signal('');
  protected readonly currency = signal('ARS');
  protected readonly jobUrl = signal('');
  protected readonly status = signal('saved');
  protected readonly appliedAt = signal('');
  protected readonly notes = signal('');
  protected readonly errors = signal<Record<string, string>>({});
  protected readonly saving = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly workModeOptions = [
    { value: 'remote', label: 'Remoto' },
    { value: 'hybrid', label: 'Híbrido' },
    { value: 'onsite', label: 'Presencial' },
  ];

  protected readonly statusOptions = allApplicationStatuses.map((s) => ({
    value: s,
    label: statusMeta(s).label,
  }));

  async ngOnInit(): Promise<void> {
    this.store.clearFeedback();
    const id = this.id();
    if (!id) {
      return;
    }
    const app = await this.store.getApplication(id);
    if (!app) {
      this.loadError.set('La postulación no existe.');
      return;
    }
    this.company.set(app.company);
    this.position.set(app.position);
    this.location.set(app.location ?? '');
    this.workMode.set(app.workMode);
    this.salary.set(app.salary != null ? String(app.salary) : '');
    this.currency.set(app.currency ?? '');
    this.jobUrl.set(app.jobUrl ?? '');
    this.status.set(app.status);
    this.appliedAt.set(toFriendlyDate(app.appliedAt));
    this.notes.set(app.notes ?? '');
  }

  protected async save(): Promise<void> {
    const appliedFriendly = this.appliedAt().trim();
    const fieldErrors = validateJobApplication({
      company: this.company(),
      position: this.position(),
      location: this.location() || null,
      workMode: this.workMode() as WorkMode,
      status: this.status() as ApplicationStatus,
      jobUrl: this.jobUrl() || null,
      notes: this.notes() || null,
      salaryRaw: this.salary(),
      currencyRaw: this.currency(),
      appliedAtFriendly: appliedFriendly,
    });
    this.errors.set(fieldErrors);
    if (hasErrors(fieldErrors)) {
      return;
    }

    let appliedAtIso: string | null = null;
    if (appliedFriendly) {
      appliedAtIso = parseFriendlyDate(appliedFriendly);
      if (!appliedAtIso) {
        this.errors.set({
          ...fieldErrors,
          appliedAt: 'Usá el formato DD/MM/AAAA (ej. 15/03/2026).',
        });
        return;
      }
    }

    const salaryTrim = this.salary().trim();
    const input: JobApplicationInput = {
      company: this.company().trim(),
      position: this.position().trim(),
      location: this.location().trim() || null,
      workMode: this.workMode() as WorkMode,
      salary: salaryTrim ? normalizeSalary(salaryTrim) : null,
      currency: this.currency().trim().toUpperCase() || null,
      jobUrl: this.jobUrl().trim() || null,
      status: this.status() as ApplicationStatus,
      appliedAt: appliedAtIso,
      notes: this.notes().trim() || null,
    };

    this.saving.set(true);
    this.store.clearFeedback();
    try {
      const id = this.id();
      const result = id
        ? await this.store.updateApplication(id, input)
        : await this.store.createApplication(input);
      if (result) {
        await this.nav.replace(['/postulaciones', result.id]);
      }
    } finally {
      this.saving.set(false);
    }
  }
}
