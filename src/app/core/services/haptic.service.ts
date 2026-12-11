import { Injectable, inject } from '@angular/core';
import { Haptics } from '@ng-native/expo/haptics';

/** Subtle haptics on key outcomes; no-ops when the module is unavailable (tests/web). */
@Injectable({ providedIn: 'root' })
export class HapticService {
  private readonly haptics = inject(Haptics);

  success(): void {
    if (!this.haptics.available()) {
      return;
    }
    this.haptics.notify('success');
  }

  error(): void {
    if (!this.haptics.available()) {
      return;
    }
    this.haptics.notify('error');
  }

  selection(): void {
    if (!this.haptics.available()) {
      return;
    }
    this.haptics.select();
  }

  lightImpact(): void {
    if (!this.haptics.available()) {
      return;
    }
    this.haptics.impact('light');
  }
}
