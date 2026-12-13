import { Injectable, computed, inject, signal } from '@angular/core';
import type { ApplicationStatus } from '../../shared/models/application-status.ts';
import type { AnalyticsSnapshot } from '../../shared/models/analytics.ts';
import type {
  ApplicationFilters,
  ApplicationStatusHistoryEntry,
  JobApplication,
  JobApplicationInput,
} from '../../shared/models/job-application.ts';
import type { Interview, InterviewInput } from '../../shared/models/interview.ts';
import {
  hasErrors,
  validateInterview,
  validateJobApplication,
} from '../../shared/utils/validation.ts';
import {
  isSqliteMissingFromBuild,
  SQLITE_MISSING_SHORT_ES,
} from '../database/sqlite-availability.ts';
import { ApplicationRepository } from '../repositories/application.repository.ts';
import { InterviewRepository } from '../repositories/interview.repository.ts';
import { AnalyticsService } from './analytics.service.ts';
import { DemoDataService } from './demo-data.service.ts';
import { HapticService } from './haptic.service.ts';
import { InterviewReminderService } from './interview-reminder.service.ts';

/**
 * App-facing facade: loads lists into signals and runs mutations with validation.
 */
@Injectable({ providedIn: 'root' })
export class JobSearchStore {
  private readonly applicationsRepo = inject(ApplicationRepository);
  private readonly interviewsRepo = inject(InterviewRepository);
  private readonly analyticsService = inject(AnalyticsService);
  private readonly demo = inject(DemoDataService);
  private readonly haptics = inject(HapticService);
  private readonly reminders = inject(InterviewReminderService);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);

  readonly applications = signal<JobApplication[]>([]);
  readonly interviews = signal<Interview[]>([]);
  readonly upcomingInterviews = signal<Interview[]>([]);
  readonly pendingReminders = signal<Interview[]>([]);
  readonly analytics = signal<AnalyticsSnapshot | null>(null);
  readonly activeCount = signal(0);

  readonly filters = signal<ApplicationFilters>({
    query: '',
    status: 'all',
    includeArchived: false,
  });

  readonly recentApplications = computed(() => this.applications().slice(0, 5));

  clearFeedback(): void {
    this.error.set(null);
    this.success.set(null);
  }

  async refreshAll(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const [apps, upcoming, reminders, active, stats, allInterviews] =
        await Promise.all([
          this.applicationsRepo.list(this.filters()),
          this.interviewsRepo.listUpcoming(),
          this.interviewsRepo.listPendingReminders(),
          this.applicationsRepo.countActive(),
          this.analyticsService.snapshot(),
          this.interviewsRepo.listAll(),
        ]);
      this.applications.set(apps);
      this.upcomingInterviews.set(upcoming);
      this.pendingReminders.set(reminders);
      this.activeCount.set(active);
      this.analytics.set(stats);
      this.interviews.set(allInterviews);
    } catch (e) {
      this.error.set(
        isSqliteMissingFromBuild(e)
          ? SQLITE_MISSING_SHORT_ES
          : e instanceof Error
            ? e.message
            : 'No se pudieron cargar los datos.',
      );
      this.haptics.error();
    } finally {
      this.loading.set(false);
    }
  }

  private noteSuccess(message: string): void {
    this.success.set(message);
    this.haptics.success();
  }

  private noteError(message: string): void {
    this.error.set(message);
    this.haptics.error();
  }

  async setFilters(partial: ApplicationFilters): Promise<void> {
    this.filters.update((f) => ({ ...f, ...partial }));
    await this.refreshApplications();
  }

  async refreshApplications(): Promise<void> {
    this.applications.set(await this.applicationsRepo.list(this.filters()));
    this.activeCount.set(await this.applicationsRepo.countActive());
    this.analytics.set(await this.analyticsService.snapshot());
  }

  async getApplication(id: string): Promise<JobApplication | null> {
    return this.applicationsRepo.getById(id);
  }

  async getHistory(
    applicationId: string,
  ): Promise<ApplicationStatusHistoryEntry[]> {
    return this.applicationsRepo.history(applicationId);
  }

  async createApplication(
    input: JobApplicationInput,
  ): Promise<JobApplication | null> {
    const errors = validateJobApplication(input);
    if (hasErrors(errors)) {
      this.noteError(Object.values(errors)[0] ?? 'Revisá el formulario.');
      return null;
    }
    try {
      const created = await this.applicationsRepo.create(input);
      this.noteSuccess('Postulación guardada.');
      await this.refreshAll();
      return created;
    } catch (e) {
      this.noteError(
        e instanceof Error ? e.message : 'No se pudo guardar la postulación.',
      );
      return null;
    }
  }

  async updateApplication(
    id: string,
    input: JobApplicationInput,
  ): Promise<JobApplication | null> {
    const errors = validateJobApplication(input);
    if (hasErrors(errors)) {
      this.noteError(Object.values(errors)[0] ?? 'Revisá el formulario.');
      return null;
    }
    try {
      const updated = await this.applicationsRepo.update(id, input);
      this.noteSuccess('Postulación actualizada.');
      await this.refreshAll();
      return updated;
    } catch (e) {
      this.noteError(
        e instanceof Error ? e.message : 'No se pudo actualizar.',
      );
      return null;
    }
  }

  async changeStatus(
    id: string,
    status: ApplicationStatus,
  ): Promise<JobApplication | null> {
    try {
      const updated = await this.applicationsRepo.changeStatus(id, status);
      this.noteSuccess('Estado actualizado.');
      await this.refreshAll();
      return updated;
    } catch (e) {
      this.noteError(
        e instanceof Error ? e.message : 'No se pudo cambiar el estado.',
      );
      return null;
    }
  }

  async archiveApplication(id: string, archived = true): Promise<boolean> {
    try {
      await this.applicationsRepo.setArchived(id, archived);
      this.noteSuccess(archived ? 'Postulación archivada.' : 'Restaurada.');
      await this.refreshAll();
      return true;
    } catch (e) {
      this.noteError(
        e instanceof Error ? e.message : 'No se pudo archivar.',
      );
      return false;
    }
  }

  async deleteApplication(id: string): Promise<boolean> {
    try {
      const linked = await this.interviewsRepo.listByApplication(id);
      for (const interview of linked) {
        await this.reminders.cancelInterview(interview.id);
      }
      await this.applicationsRepo.delete(id);
      this.noteSuccess('Postulación eliminada.');
      await this.refreshAll();
      return true;
    } catch (e) {
      this.noteError(
        e instanceof Error ? e.message : 'No se pudo eliminar.',
      );
      return false;
    }
  }

  async createInterview(input: InterviewInput): Promise<Interview | null> {
    const errors = validateInterview(input);
    if (hasErrors(errors)) {
      this.noteError(Object.values(errors)[0] ?? 'Revisá el formulario.');
      return null;
    }
    try {
      const created = await this.interviewsRepo.create(input);
      await this.reminders.syncInterview(created);
      const reminderNote = this.reminders.lastMessage();
      this.noteSuccess(
        reminderNote
          ? `Entrevista guardada. ${reminderNote}`
          : 'Entrevista guardada.',
      );
      await this.refreshAll();
      return created;
    } catch (e) {
      this.noteError(
        e instanceof Error ? e.message : 'No se pudo guardar la entrevista.',
      );
      return null;
    }
  }

  async updateInterview(
    id: string,
    input: InterviewInput,
  ): Promise<Interview | null> {
    const errors = validateInterview(input);
    if (hasErrors(errors)) {
      this.noteError(Object.values(errors)[0] ?? 'Revisá el formulario.');
      return null;
    }
    try {
      const updated = await this.interviewsRepo.update(id, input);
      await this.reminders.syncInterview(updated);
      const reminderNote = this.reminders.lastMessage();
      this.noteSuccess(
        reminderNote
          ? `Entrevista actualizada. ${reminderNote}`
          : 'Entrevista actualizada.',
      );
      await this.refreshAll();
      return updated;
    } catch (e) {
      this.noteError(
        e instanceof Error ? e.message : 'No se pudo actualizar la entrevista.',
      );
      return null;
    }
  }

  async deleteInterview(id: string): Promise<boolean> {
    try {
      await this.reminders.cancelInterview(id);
      await this.interviewsRepo.delete(id);
      this.noteSuccess('Entrevista eliminada.');
      await this.refreshAll();
      return true;
    } catch (e) {
      this.noteError(
        e instanceof Error ? e.message : 'No se pudo eliminar la entrevista.',
      );
      return false;
    }
  }

  async getInterview(id: string): Promise<Interview | null> {
    return this.interviewsRepo.getById(id);
  }

  async interviewsFor(applicationId: string): Promise<Interview[]> {
    return this.interviewsRepo.listByApplication(applicationId);
  }

  async removeDemoData(): Promise<number> {
    const n = await this.demo.removeAll();
    this.success.set(
      n > 0
        ? `Se eliminaron ${n} datos de demostración.`
        : 'No había datos de demostración.',
    );
    await this.refreshAll();
    return n;
  }
}
