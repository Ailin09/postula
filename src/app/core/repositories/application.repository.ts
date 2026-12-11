import { Injectable } from '@angular/core';
import type { ApplicationStatus } from '../../shared/models/application-status.ts';
import type {
  ApplicationFilters,
  ApplicationStatusHistoryEntry,
  JobApplication,
  JobApplicationInput,
} from '../../shared/models/job-application.ts';
import { createId } from '../../shared/utils/id.ts';
import { getPostulaDb, type PostulaSql } from '../database/postula-db.ts';

interface ApplicationRow {
  id: string;
  company: string;
  position: string;
  location: string | null;
  work_mode: string;
  salary: number | null;
  currency: string | null;
  job_url: string | null;
  status: string;
  applied_at: string | null;
  notes: string | null;
  archived: number;
  is_demo: number;
  created_at: string;
  updated_at: string;
}

interface HistoryRow {
  id: string;
  application_id: string;
  status: string;
  changed_at: string;
  note: string | null;
}

function mapApplication(row: ApplicationRow): JobApplication {
  return {
    id: row.id,
    company: row.company,
    position: row.position,
    location: row.location,
    workMode: row.work_mode as JobApplication['workMode'],
    salary: row.salary,
    currency: row.currency,
    jobUrl: row.job_url,
    status: row.status as ApplicationStatus,
    appliedAt: row.applied_at,
    notes: row.notes,
    archived: row.archived === 1,
    isDemo: row.is_demo === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapHistory(row: HistoryRow): ApplicationStatusHistoryEntry {
  return {
    id: row.id,
    applicationId: row.application_id,
    status: row.status as ApplicationStatus,
    changedAt: row.changed_at,
    note: row.note,
  };
}

@Injectable({ providedIn: 'root' })
export class ApplicationRepository {
  private async db(): Promise<PostulaSql> {
    return getPostulaDb();
  }

  async list(filters: ApplicationFilters = {}): Promise<JobApplication[]> {
    const db = await this.db();
    const where: string[] = [];
    const params: unknown[] = [];

    if (!filters.includeArchived) {
      where.push('archived = 0');
    }
    if (filters.status && filters.status !== 'all') {
      where.push('status = ?');
      params.push(filters.status);
    }
    if (filters.query?.trim()) {
      where.push('(company LIKE ? OR position LIKE ?)');
      const q = `%${filters.query.trim()}%`;
      params.push(q, q);
    }

    const sql = `
      SELECT * FROM job_application
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY updated_at DESC
    `;
    const rows = await db.getAllAsync<ApplicationRow>(sql, ...params);
    return rows.map(mapApplication);
  }

  async getById(id: string): Promise<JobApplication | null> {
    const db = await this.db();
    const row = await db.getFirstAsync<ApplicationRow>(
      'SELECT * FROM job_application WHERE id = ?',
      id,
    );
    return row ? mapApplication(row) : null;
  }

  async create(input: JobApplicationInput): Promise<JobApplication> {
    const db = await this.db();
    const now = new Date().toISOString();
    const id = createId();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT INTO job_application (
          id, company, position, location, work_mode, salary, currency, job_url,
          status, applied_at, notes, archived, is_demo, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
        id,
        input.company.trim(),
        input.position.trim(),
        input.location?.trim() || null,
        input.workMode,
        input.salary ?? null,
        input.currency?.trim() || null,
        input.jobUrl?.trim() || null,
        input.status,
        input.appliedAt ?? null,
        input.notes?.trim() || null,
        input.isDemo ? 1 : 0,
        now,
        now,
      );
      await db.runAsync(
        `INSERT INTO application_status_history (id, application_id, status, changed_at, note)
         VALUES (?, ?, ?, ?, ?)`,
        createId(),
        id,
        input.status,
        now,
        'Creación',
      );
    });
    const created = await this.getById(id);
    if (!created) {
      throw new Error('No se pudo crear la postulación.');
    }
    return created;
  }

  async update(id: string, input: JobApplicationInput): Promise<JobApplication> {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Postulación no encontrada.');
    }
    const db = await this.db();
    const now = new Date().toISOString();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `UPDATE job_application SET
          company = ?, position = ?, location = ?, work_mode = ?, salary = ?,
          currency = ?, job_url = ?, status = ?, applied_at = ?, notes = ?, updated_at = ?
         WHERE id = ?`,
        input.company.trim(),
        input.position.trim(),
        input.location?.trim() || null,
        input.workMode,
        input.salary ?? null,
        input.currency?.trim() || null,
        input.jobUrl?.trim() || null,
        input.status,
        input.appliedAt ?? null,
        input.notes?.trim() || null,
        now,
        id,
      );
      if (existing.status !== input.status) {
        await db.runAsync(
          `INSERT INTO application_status_history (id, application_id, status, changed_at, note)
           VALUES (?, ?, ?, ?, ?)`,
          createId(),
          id,
          input.status,
          now,
          'Cambio de estado',
        );
      }
    });
    const updated = await this.getById(id);
    if (!updated) {
      throw new Error('No se pudo actualizar la postulación.');
    }
    return updated;
  }

  async changeStatus(
    id: string,
    status: ApplicationStatus,
    note?: string,
  ): Promise<JobApplication> {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Postulación no encontrada.');
    }
    if (existing.status === status) {
      return existing;
    }
    const db = await this.db();
    const now = new Date().toISOString();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        'UPDATE job_application SET status = ?, updated_at = ? WHERE id = ?',
        status,
        now,
        id,
      );
      await db.runAsync(
        `INSERT INTO application_status_history (id, application_id, status, changed_at, note)
         VALUES (?, ?, ?, ?, ?)`,
        createId(),
        id,
        status,
        now,
        note?.trim() || 'Cambio de estado',
      );
    });
    const updated = await this.getById(id);
    if (!updated) {
      throw new Error('No se pudo cambiar el estado.');
    }
    return updated;
  }

  async setArchived(id: string, archived: boolean): Promise<JobApplication> {
    const db = await this.db();
    const now = new Date().toISOString();
    await db.runAsync(
      'UPDATE job_application SET archived = ?, updated_at = ? WHERE id = ?',
      archived ? 1 : 0,
      now,
      id,
    );
    const updated = await this.getById(id);
    if (!updated) {
      throw new Error('Postulación no encontrada.');
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    const db = await this.db();
    await db.runAsync('DELETE FROM job_application WHERE id = ?', id);
  }

  async history(applicationId: string): Promise<ApplicationStatusHistoryEntry[]> {
    const db = await this.db();
    const rows = await db.getAllAsync<HistoryRow>(
      `SELECT * FROM application_status_history
       WHERE application_id = ?
       ORDER BY changed_at DESC`,
      applicationId,
    );
    return rows.map(mapHistory);
  }

  async deleteDemo(): Promise<number> {
    const db = await this.db();
    const result = await db.runAsync(
      'DELETE FROM job_application WHERE is_demo = 1',
    );
    return result.changes;
  }

  async countActive(): Promise<number> {
    const db = await this.db();
    const row = await db.getFirstAsync<{ c: number }>(
      `SELECT COUNT(*) as c FROM job_application
       WHERE archived = 0 AND status NOT IN ('rejected', 'offer')`,
    );
    return row?.c ?? 0;
  }
}
