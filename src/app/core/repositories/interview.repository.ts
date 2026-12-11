import { Injectable } from '@angular/core';
import type {
  Interview,
  InterviewInput,
} from '../../shared/models/interview.ts';
import { createId } from '../../shared/utils/id.ts';
import { getPostulaDb, type PostulaSql } from '../database/postula-db.ts';

interface InterviewRow {
  id: string;
  application_id: string;
  scheduled_at: string;
  interview_type: string;
  modality: string;
  meeting_url: string | null;
  notes: string | null;
  reminder_minutes: number | null;
  created_at: string;
}

function mapInterview(row: InterviewRow): Interview {
  return {
    id: row.id,
    applicationId: row.application_id,
    scheduledAt: row.scheduled_at,
    interviewType: row.interview_type as Interview['interviewType'],
    modality: row.modality as Interview['modality'],
    meetingUrl: row.meeting_url,
    notes: row.notes,
    reminderMinutes: row.reminder_minutes,
    createdAt: row.created_at,
  };
}

@Injectable({ providedIn: 'root' })
export class InterviewRepository {
  private async db(): Promise<PostulaSql> {
    return getPostulaDb();
  }

  async listUpcoming(nowIso = new Date().toISOString()): Promise<Interview[]> {
    const db = await this.db();
    const rows = await db.getAllAsync<InterviewRow>(
      `SELECT i.* FROM interview i
       INNER JOIN job_application a ON a.id = i.application_id
       WHERE i.scheduled_at >= ? AND a.archived = 0
       ORDER BY i.scheduled_at ASC`,
      nowIso,
    );
    return rows.map(mapInterview);
  }

  async listAll(): Promise<Interview[]> {
    const db = await this.db();
    const rows = await db.getAllAsync<InterviewRow>(
      'SELECT * FROM interview ORDER BY scheduled_at ASC',
    );
    return rows.map(mapInterview);
  }

  async listByApplication(applicationId: string): Promise<Interview[]> {
    const db = await this.db();
    const rows = await db.getAllAsync<InterviewRow>(
      `SELECT * FROM interview WHERE application_id = ?
       ORDER BY scheduled_at ASC`,
      applicationId,
    );
    return rows.map(mapInterview);
  }

  async getById(id: string): Promise<Interview | null> {
    const db = await this.db();
    const row = await db.getFirstAsync<InterviewRow>(
      'SELECT * FROM interview WHERE id = ?',
      id,
    );
    return row ? mapInterview(row) : null;
  }

  async create(input: InterviewInput): Promise<Interview> {
    const db = await this.db();
    const id = createId();
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO interview (
        id, application_id, scheduled_at, interview_type, modality,
        meeting_url, notes, reminder_minutes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      input.applicationId,
      input.scheduledAt,
      input.interviewType,
      input.modality,
      input.meetingUrl?.trim() || null,
      input.notes?.trim() || null,
      input.reminderMinutes ?? null,
      now,
    );
    const created = await this.getById(id);
    if (!created) {
      throw new Error('No se pudo crear la entrevista.');
    }
    return created;
  }

  async update(id: string, input: InterviewInput): Promise<Interview> {
    const db = await this.db();
    await db.runAsync(
      `UPDATE interview SET
        application_id = ?, scheduled_at = ?, interview_type = ?, modality = ?,
        meeting_url = ?, notes = ?, reminder_minutes = ?
       WHERE id = ?`,
      input.applicationId,
      input.scheduledAt,
      input.interviewType,
      input.modality,
      input.meetingUrl?.trim() || null,
      input.notes?.trim() || null,
      input.reminderMinutes ?? null,
      id,
    );
    const updated = await this.getById(id);
    if (!updated) {
      throw new Error('Entrevista no encontrada.');
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    const db = await this.db();
    await db.runAsync('DELETE FROM interview WHERE id = ?', id);
  }

  /** Upcoming interviews that have reminderMinutes set (Phase 5 will schedule OS notifs). */
  async listPendingReminders(
    nowIso = new Date().toISOString(),
  ): Promise<Interview[]> {
    const db = await this.db();
    const rows = await db.getAllAsync<InterviewRow>(
      `SELECT * FROM interview
       WHERE scheduled_at >= ? AND reminder_minutes IS NOT NULL
       ORDER BY scheduled_at ASC`,
      nowIso,
    );
    return rows.map(mapInterview);
  }
}
