import { Component, input, output } from '@angular/core';
import { Pressable, View } from '@ng-native/components';

/**
 * Card surface for interactive rows or grouped content.
 * Soft border + 14 radius — professional without heavy chrome.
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
      border-radius: 14px;
      background-color: var(--postula-surface, #292b30);
      border-width: 1px;
      border-color: var(--postula-border, #3a3c41);
      gap: 6px;
    }
  `,
})
export class UiCard {
  readonly interactive = input(false);
  readonly accessibilityLabel = input<string | undefined>(undefined);
  readonly pressed = output<void>();
}
