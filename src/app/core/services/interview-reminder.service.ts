import { Injectable, inject, signal } from '@angular/core';
import {
  ImportanceLevel,
  Notifications,
  TriggerType,
} from '@ng-native/expo/notifications';
import type { Interview } from '../../shared/models/interview.ts';
import {
  interviewModalityLabels,
  interviewTypeLabels,
} from '../../shared/models/interview.ts';
import { formatDateTime } from '../../shared/utils/format.ts';

const CHANNEL_ID = 'postula-interview-reminders';

export function reminderNotificationId(interviewId: string): string {
  return `postula-interview-${interviewId}`;
}

export function reminderFireAt(interview: Interview): Date | null {
  if (interview.reminderMinutes == null) {
    return null;
  }
  const scheduled = Date.parse(interview.scheduledAt);
  if (Number.isNaN(scheduled)) {
    return null;
  }
  return new Date(scheduled - interview.reminderMinutes * 60_000);
}

/**
 * Schedules / cancels local interview reminders via expo-notifications.
 * Degrades gracefully when the module is missing, permission is denied, or the fire time is past.
 */
@Injectable({ providedIn: 'root' })
export class InterviewReminderService {
  private readonly notifications = inject(Notifications);
  private channelReady = false;

  /** Last human-readable status for UI (permission denied, scheduled, skipped…). */
  readonly lastMessage = signal<string | null>(null);

  async ensureChannel(): Promise<void> {
    if (this.channelReady || !this.notifications.available()) {
      return;
    }
    try {
      await this.notifications.setChannel(CHANNEL_ID, {
        name: 'Recordatorios de entrevistas',
        importance: ImportanceLevel.HIGH,
        description: 'Avisos locales antes de tus entrevistas en POSTULA.',
      });
      this.channelReady = true;
    } catch {
      // Channel setup can fail in Expo Go edge cases; scheduling may still work with default.
    }
  }

  /**
   * Ask permission once when useful, then schedule.
   * @returns whether a future notification was scheduled.
   */
  async syncInterview(interview: Interview): Promise<boolean> {
    await this.cancelInterview(interview.id);

    const fireAt = reminderFireAt(interview);
    if (!fireAt) {
      this.lastMessage.set(null);
      return false;
    }
    if (fireAt.getTime() <= Date.now()) {
      this.lastMessage.set(
        'El recordatorio ya pasó; no se programó ninguna notificación.',
      );
      return false;
    }

    if (!this.notifications.available()) {
      this.lastMessage.set(
        'Las notificaciones no funcionan en Expo Go (Android SDK 53+). Usá un development build para probar avisos.',
      );
      return false;
    }

    const granted = await this.notifications.permission.ensure();
    if (!granted) {
      this.lastMessage.set(
        'Sin permiso de notificaciones: la entrevista se guardó, pero el recordatorio no se programó. Podés activarlo en Ajustes.',
      );
      return false;
    }

    await this.ensureChannel();

    try {
      this.notifications.setHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
    } catch {
      // Handler is best-effort for foreground presentation.
    }

    const typeLabel = interviewTypeLabels[interview.interviewType];
    const modality = interviewModalityLabels[interview.modality];
    const id = await this.notifications.schedule({
      identifier: reminderNotificationId(interview.id),
      content: {
        title: `Recordatorio: ${typeLabel}`,
        body: `${modality} · ${formatDateTime(interview.scheduledAt)}`,
        data: {
          interviewId: interview.id,
          applicationId: interview.applicationId,
          url: `/agenda/${interview.id}/editar`,
        },
        sound: true,
      },
      trigger: {
        type: TriggerType.DATE,
        date: fireAt,
        channelId: CHANNEL_ID,
      },
    });

    if (!id) {
      this.lastMessage.set(
        'No se pudo programar el recordatorio en este build (¿Expo Go / módulo?).',
      );
      return false;
    }

    this.lastMessage.set(
      `Recordatorio programado para ${formatDateTime(fireAt.toISOString())}.`,
    );
    return true;
  }

  async cancelInterview(interviewId: string): Promise<void> {
    if (!this.notifications.available()) {
      return;
    }
    try {
      await this.notifications.cancel(reminderNotificationId(interviewId));
    } catch {
      // Idempotent: missing id is fine.
    }
  }

  /** Reconcile OS schedule with SQLite rows (e.g. after seed / cold start). */
  async syncAll(interviews: readonly Interview[]): Promise<void> {
    for (const interview of interviews) {
      await this.syncInterview(interview);
    }
  }

  /**
   * QA helper: fire a local notification in a few seconds (not tied to an interview).
   * Use this to verify OS notifications without waiting 15+ minutes.
   */
  async scheduleSmokeTest(delaySeconds = 15): Promise<boolean> {
    if (!this.notifications.available()) {
      this.lastMessage.set(
        'No se puede probar el aviso en Expo Go. Instalá un development build (ver docs/notifications-testing.md).',
      );
      return false;
    }

    const granted = await this.notifications.permission.ensure();
    if (!granted) {
      this.lastMessage.set(
        'Sin permiso de notificaciones. Activalo en Ajustes del celular y reintentá.',
      );
      return false;
    }

    await this.ensureChannel();
    try {
      this.notifications.setHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
    } catch {
      // best-effort
    }

    const fireAt = new Date(Date.now() + Math.max(5, delaySeconds) * 1000);
    const id = await this.notifications.schedule({
      identifier: 'postula-smoke-test',
      content: {
        title: 'POSTULA — prueba de aviso',
        body: 'Si ves esto, las notificaciones locales funcionan en este build.',
        data: { url: '/' },
        sound: true,
      },
      trigger: {
        type: TriggerType.DATE,
        date: fireAt,
        channelId: CHANNEL_ID,
      },
    });

    if (!id) {
      this.lastMessage.set(
        'No se pudo programar la prueba. En Expo Go Android esto es esperado; usá un development build.',
      );
      return false;
    }

    this.lastMessage.set(
      `Prueba programada: deberías ver un aviso en ~${delaySeconds} s (dejá la app en segundo plano).`,
    );
    return true;
  }
}
