import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import type { ApplicationStatus } from '../models/application-status.ts';
import { UiStatusChip } from './ui-status-chip.ts';

/**
 * List row / card without ng-content projection.
 * Angular Native often drops projected children inside Pressable, which
 * showed up as empty tappable blocks on Inicio and list screens.
 */
@Component({
  selector: 'ui-card',
  imports: [Pressable, Text, View, UiStatusChip],
  template: `
    @if (interactive()) {
      <pressable
        class="card"
        accessibilityRole="button"
        [accessibilityLabel]="a11y()"
        (press)="pressed.emit()"
      >
        <text class="title">{{ title() }}</text>
        @if (meta()) {
          <text class="meta">{{ meta() }}</text>
        }
        @if (accent()) {
          <text class="accent">{{ accent() }}</text>
        }
        @if (status(); as s) {
          <ui-status-chip [status]="s" />
        }
        @if (badge()) {
          <text class="badge">{{ badge() }}</text>
        }
      </pressable>
    } @else {
      <view class="card" [accessibilityLabel]="a11y()">
        <text class="title">{{ title() }}</text>
        @if (meta()) {
          <text class="meta">{{ meta() }}</text>
        }
        @if (accent()) {
          <text class="accent">{{ accent() }}</text>
        }
        @if (status(); as s) {
          <ui-status-chip [status]="s" />
        }
        @if (badge()) {
          <text class="badge">{{ badge() }}</text>
        }
      </view>
    }
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    .card {
      min-height: 48px;
      padding: 16px;
      border-radius: 14px;
      background-color: var(--postula-surface, #292b30);
      border-width: 1px;
      border-color: var(--postula-border, #3a3c41);
      gap: 6px;
    }
    .title {
      color: var(--postula-text, #f6f1e8);
      font-size: 16px;
      font-weight: 700;
    }
    .meta {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 14px;
    }
    .accent {
      color: var(--postula-accent, #f2a04a);
      font-size: 13px;
      font-weight: 600;
    }
    .badge {
      color: var(--postula-accent, #f2a04a);
      font-size: 12px;
      font-weight: 700;
    }
  `,
})
export class UiCard {
  readonly title = input.required<string>();
  readonly meta = input('');
  readonly accent = input('');
  readonly badge = input('');
  readonly status = input<ApplicationStatus | null>(null);
  readonly interactive = input(false);
  readonly accessibilityLabel = input<string | undefined>(undefined);
  readonly pressed = output<void>();

  protected readonly a11y = computed(
    () => this.accessibilityLabel() || this.title(),
  );
}
