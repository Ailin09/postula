import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { NativeHeader, TabSafeAreaView } from '@ng-native/router';

/**
 * Shared Phase-2 stub screen: title + short Spanish copy.
 * Feature pages supply copy; design system arrives in Phase 3.
 */
@Component({
  selector: 'app-feature-stub',
  imports: [NativeHeader, TabSafeAreaView, Text, View],
  template: `
    <native-header [title]="title()" />
    <tab-safe-area-view class="screen" [edges]="['bottom']">
      <view class="body">
        <text class="brand">POSTULA</text>
        <text class="title">{{ title() }}</text>
        <text class="hint">{{ description() }}</text>
      </view>
    </tab-safe-area-view>
  `,
  styles: `
    :host {
      flex: 1;
      background-color: var(--postula-bg, #17191d);
    }
    .screen {
      flex: 1;
      background-color: var(--postula-bg, #17191d);
    }
    .body {
      flex: 1;
      gap: 10px;
      padding: 24px;
      justify-content: center;
    }
    .brand {
      color: var(--postula-accent, #f2a04a);
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 1.2px;
    }
    .title {
      color: var(--postula-text, #f6f1e8);
      font-size: 28px;
      font-weight: 700;
    }
    .hint {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 16px;
      line-height: 22px;
    }
  `,
  host: {
    style: 'flex: 1',
  },
})
export class FeatureStubPage {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
