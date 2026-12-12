import { Component, computed, input } from '@angular/core';
import { ActivityIndicator, Text, View } from '@ng-native/components';
import { NgIcon } from '@ng-native/icons';
import {
  lucideAlertCircle,
  lucideCheckCircle2,
  lucideInbox,
} from '@ng-icons/lucide';

export type UiFeedbackKind = 'empty' | 'loading' | 'error' | 'success';

/**
 * Status panel — not tappable, not a CTA. Quiet surface + icon + copy.
 */
@Component({
  selector: 'ui-feedback',
  imports: [ActivityIndicator, NgIcon, Text, View],
  template: `
    <view
      class="panel"
      [class.kind-empty]="kind() === 'empty'"
      [class.kind-loading]="kind() === 'loading'"
      [class.kind-error]="kind() === 'error'"
      [class.kind-success]="kind() === 'success'"
      accessibilityRole="summary"
      [accessibilityLabel]="a11y()"
      [accessibilityLiveRegion]="kind() === 'loading' ? 'polite' : 'none'"
    >
      @if (kind() === 'loading') {
        <activity-indicator size="large" [color]="'#f2a04a'" />
      } @else {
        <ng-icon [svg]="iconSvg()" [size]="28" [color]="iconColor()" />
      }
      <text class="title">{{ title() }}</text>
      @if (message()) {
        <text class="message">{{ message() }}</text>
      }
    </view>
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    .panel {
      gap: 8px;
      padding: 18px 16px;
      border-radius: 12px;
      background-color: #1e2024;
      border-width: 1px;
      border-style: dashed;
      border-color: #3a3c41;
      align-items: flex-start;
    }
    .kind-error {
      border-style: solid;
      border-color: #e47777;
      background-color: #292b30;
    }
    .kind-success {
      border-style: solid;
      border-color: #66b58a;
      background-color: #292b30;
    }
    .title {
      color: #f6f1e8;
      font-size: 16px;
      font-weight: 600;
    }
    .message {
      color: #b8b5ae;
      font-size: 14px;
      line-height: 20px;
    }
  `,
})
export class UiFeedback {
  readonly kind = input.required<UiFeedbackKind>();
  readonly title = input.required<string>();
  readonly message = input('');

  protected readonly iconSvg = computed(() => {
    switch (this.kind()) {
      case 'empty':
        return lucideInbox;
      case 'error':
        return lucideAlertCircle;
      case 'success':
        return lucideCheckCircle2;
      default:
        return lucideInbox;
    }
  });

  protected readonly iconColor = computed(() => {
    switch (this.kind()) {
      case 'error':
        return '#E47777';
      case 'success':
        return '#66B58A';
      default:
        return '#B8B5AE';
    }
  });

  protected readonly a11y = computed(() => {
    const msg = this.message();
    return msg ? `${this.title()}. ${msg}` : this.title();
  });
}
