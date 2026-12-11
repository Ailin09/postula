import { Injectable } from '@angular/core';
import type { AnalyticsSnapshot } from '../../shared/models/analytics.ts';
import { getPostulaDb } from '../database/postula-db.ts';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  async snapshot(): Promise<AnalyticsSnapshot> {
    const db = await getPostulaDb();
    const totalRow = await db.getFirstAsync<{ c: number }>(
      'SELECT COUNT(*) as c FROM job_application WHERE archived = 0',
    );
    const activeRow = await db.getFirstAsync<{ c: number }>(
      `SELECT COUNT(*) as c FROM job_application
       WHERE archived = 0 AND status NOT IN ('rejected', 'offer')`,
    );
    const interviewRow = await db.getFirstAsync<{ c: number }>(
      `SELECT COUNT(*) as c FROM job_application
       WHERE archived = 0 AND status IN ('interview', 'technical')`,
    );
    const offerRow = await db.getFirstAsync<{ c: number }>(
      `SELECT COUNT(*) as c FROM job_application
       WHERE archived = 0 AND status = 'offer'`,
    );
    const rejectedRow = await db.getFirstAsync<{ c: number }>(
      `SELECT COUNT(*) as c FROM job_application
       WHERE archived = 0 AND status = 'rejected'`,
    );
    const appliedLike = await db.getFirstAsync<{ c: number }>(
      `SELECT COUNT(*) as c FROM job_application
       WHERE archived = 0 AND status IN ('applied', 'interview', 'technical', 'offer', 'rejected')`,
    );
    const responded = await db.getFirstAsync<{ c: number }>(
      `SELECT COUNT(*) as c FROM job_application
       WHERE archived = 0 AND status IN ('interview', 'technical', 'offer', 'rejected')`,
    );

    const applied = appliedLike?.c ?? 0;
    const responseCount = responded?.c ?? 0;
    const responseRate =
      applied > 0 ? Math.round((responseCount / applied) * 1000) / 10 : null;

    const monthlyRows = await db.getAllAsync<{ month: string; count: number }>(
      `SELECT substr(created_at, 1, 7) as month, COUNT(*) as count
       FROM job_application
       WHERE archived = 0
       GROUP BY substr(created_at, 1, 7)
       ORDER BY month ASC`,
    );

    return {
      total: totalRow?.c ?? 0,
      active: activeRow?.c ?? 0,
      interviews: interviewRow?.c ?? 0,
      offers: offerRow?.c ?? 0,
      rejected: rejectedRow?.c ?? 0,
      responseRate,
      monthly: monthlyRows,
    };
  }
}
