import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SafeAreaProvider } from '@ng-native/components';
import { ColorScheme, StatusBar } from '@ng-native/device';
import { Notifications } from '@ng-native/expo/notifications';
import { NativeStackOutlet } from '@ng-native/router';

/**
 * App shell: native stack outlet under a safe-area provider.
 * Theme tokens live in this file's `styles` (Angular Native forbids imported values there).
 */
@Component({
  imports: [NativeStackOutlet, SafeAreaProvider],
  selector: 'app-root',
  template: `
    <safe-area-provider class="root">
      <native-stack-outlet />
    </safe-area-provider>
  `,
  styles: `
    :host {
      flex: 1;
      --postula-bg: #17191d;
      --postula-surface: #2a2c31;
      --postula-surface-secondary: #35373d;
      --postula-text: #f6f1e8;
      --postula-text-secondary: #b8b5ae;
      --postula-accent: #f2a04a;
      --postula-success: #66b58a;
      --postula-alert: #e47777;
      --postula-border: #3a3c41;
      --postula-font-title: 28px;
      --postula-font-section: 22px;
      --postula-font-subtitle: 17px;
      --postula-font-body: 16px;
      --postula-font-meta: 14px;
      background-color: var(--postula-bg);
    }
    .root {
      flex: 1;
      background-color: var(--postula-bg);
    }
  `,
})
export class App {
  private readonly notifications = inject(Notifications);
  private readonly router = inject(Router);

  constructor() {
    inject(ColorScheme).set('dark');
    inject(StatusBar).set({ style: 'light' });

    // Route once when a notification is tapped (including cold start).
    effect(() => {
      const tapped = this.notifications.take();
      if (!tapped) {
        return;
      }
      const data = tapped.notification.request.content.data as
        | { url?: string }
        | undefined;
      if (data?.url) {
        void this.router.navigateByUrl(data.url);
      }
    });
  }
}
