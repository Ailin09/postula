import { Component, computed, input } from '@angular/core';
import { View } from '@ng-native/components';

/**
 * Screen / list-item enter: clear fade + rise.
 * Uses compiled CSS keyframes (Angular Native native stylesheet) so motion
 * is visible on device without relying on AnimatedStyle attachment timing.
 */
@Component({
  selector: 'ui-enter',
  imports: [View],
  template: `
    <view class="enter" [style]="delayStyle()">
      <ng-content />
    </view>
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    @keyframes postula-enter {
      from {
        opacity: 0;
        transform: translateY(28px) scale(0.97);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
    .enter {
      align-self: stretch;
      gap: 12px;
      opacity: 0;
      animation: postula-enter 620ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }
  `,
})
export class UiEnter {
  /** Stagger delay in ms (e.g. index * 70). Capped so long lists stay snappy. */
  readonly delayMs = input(0);

  protected readonly delayStyle = computed(() => {
    const ms = Math.min(Math.max(this.delayMs(), 0), 720);
    return ms > 0 ? { animationDelay: `${ms}ms` } : {};
  });
}
