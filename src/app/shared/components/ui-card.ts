import { Component, input, output } from '@angular/core';
import { Pressable, View } from '@ng-native/components';

/**
 * Card surface only when it wraps an interaction (press) or grouped actionable content.
 * Prefer plain layout when no interaction is needed.
 */
@Component({
  selector: 'ui-card',
  imports: [Pressable, View],
  template: `
    @if (interactive()) {
      <pressable
        class="card"
        accessibilityRole="button"
        [accessibilityLabel]="accessibilityLabel()"
        (press)="pressed.emit()"
      >
        <ng-content />
      </pressable>
    } @else {
      <view class="card" [accessibilityLabel]="accessibilityLabel()">
        <ng-content />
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
      border-radius: 12px;
      background-color: var(--postula-surface, #292b30);
      border-width: 1px;
      border-color: var(--postula-border, #45474b);
      gap: 8px;
    }
  `,
})
export class UiCard {
  /** When true, the card is a press target (≥48dp). */
  readonly interactive = input(false);
  readonly accessibilityLabel = input<string | undefined>(undefined);
  readonly pressed = output<void>();
}
