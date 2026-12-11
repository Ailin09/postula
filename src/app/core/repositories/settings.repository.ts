import { Injectable } from '@angular/core';
import { getPostulaDb } from '../database/postula-db.ts';

@Injectable({ providedIn: 'root' })
export class SettingsRepository {
  async get(key: string): Promise<string | null> {
    const db = await getPostulaDb();
    const row = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM app_setting WHERE key = ?',
      key,
    );
    return row?.value ?? null;
  }

  async set(key: string, value: string): Promise<void> {
    const db = await getPostulaDb();
    await db.runAsync(
      `INSERT INTO app_setting (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      key,
      value,
    );
  }

  async remove(key: string): Promise<void> {
    const db = await getPostulaDb();
    await db.runAsync('DELETE FROM app_setting WHERE key = ?', key);
  }
}
