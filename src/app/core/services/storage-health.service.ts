import { Injectable, signal } from '@angular/core';
import { getPostulaDb } from '../database/postula-db.ts';
import {
  isSqliteMissingFromBuild,
  SQLITE_MISSING_DETAIL_ES,
  SQLITE_MISSING_SHORT_ES,
} from '../database/sqlite-availability.ts';

/**
 * Probes `@ng-native/expo/database` once at launch.
 * When Expo Go / the binary lacks `expo-sqlite`, the app shows a Spanish gate instead of crashing.
 */
@Injectable({ providedIn: 'root' })
export class StorageHealthService {
  readonly ready = signal(false);
  readonly available = signal(true);
  readonly detail = signal<string | null>(null);

  async probe(): Promise<void> {
    try {
      await getPostulaDb();
      this.available.set(true);
      this.detail.set(null);
    } catch (error) {
      this.available.set(false);
      this.detail.set(
        isSqliteMissingFromBuild(error)
          ? SQLITE_MISSING_DETAIL_ES
          : error instanceof Error
            ? `${SQLITE_MISSING_SHORT_ES}\n\nDetalle: ${error.message}`
            : SQLITE_MISSING_SHORT_ES,
      );
    } finally {
      this.ready.set(true);
    }
  }
}
