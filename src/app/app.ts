import { Component, inject } from '@angular/core';
import { SafeAreaProvider } from '@ng-native/components';
import { ColorScheme, StatusBar } from '@ng-native/device';
import { NativeStackOutlet } from '@ng-native/router';

/**
 * App shell: native stack outlet under a safe-area provider.
 * Tab bar and feature stubs live under the route tree.
 *
 * Theme tokens are written in this file's `styles` (Angular Native evaluates
 * `styles`/`host` at build time and rejects values imported from other files).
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
      --postula-surface: #292b30;
      --postula-surface-secondary: #34363c;
      --postula-text: #f6f1e8;
      --postula-text-secondary: #b8b5ae;
      --postula-accent: #f2a04a;
      --postula-success: #66b58a;
      --postula-alert: #e47777;
      --postula-border: #45474b;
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
  constructor() {
    // Brand is dark-first; lock scheme so chrome (tabs/headers) matches tokens.
    inject(ColorScheme).set('dark');
    inject(StatusBar).set({ style: 'light' });
  }
}
