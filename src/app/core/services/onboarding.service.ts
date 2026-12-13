import { Injectable, inject, signal } from '@angular/core';
import {
  isSqliteMissingFromBuild,
  SQLITE_MISSING_SHORT_ES,
} from '../database/sqlite-availability.ts';
import { SettingsRepository } from '../repositories/settings.repository.ts';
import { DemoDataService } from './demo-data.service.ts';

const KEY = 'onboarding_complete';

@Injectable({ providedIn: 'root' })
export class OnboardingService {
  private readonly settings = inject(SettingsRepository);
  private readonly demo = inject(DemoDataService);

  readonly ready = signal(false);
  readonly completed = signal(false);
  readonly error = signal<string | null>(null);

  async load(): Promise<void> {
    try {
      const value = await this.settings.get(KEY);
      this.completed.set(value === '1');
      this.error.set(null);
    } catch (e) {
      this.error.set(
        isSqliteMissingFromBuild(e)
          ? SQLITE_MISSING_SHORT_ES
          : e instanceof Error
            ? e.message
            : 'No se pudo leer el onboarding.',
      );
    } finally {
      this.ready.set(true);
    }
  }

  async complete(options?: { seedDemo?: boolean }): Promise<void> {
    if (options?.seedDemo) {
      await this.demo.seed();
    }
    await this.settings.set(KEY, '1');
    this.completed.set(true);
  }

  async skip(): Promise<void> {
    await this.complete({ seedDemo: false });
  }
}
