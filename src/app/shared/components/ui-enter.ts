import { Component, OnInit, input } from '@angular/core';
import { View } from '@ng-native/components';
import { Animated, AnimatedStyle, Easing } from '@ng-native/components/animations';

/**
 * Screen / section enter: short fade + slight rise. One intentional motion, not bounce.
 */
@Component({
  selector: 'ui-enter',
  imports: [View, AnimatedStyle],
  template: `
    <view
      class="enter"
      [animatedStyle]="{ opacity: opacity, transform: [{ translateY: translateY }] }"
    >
      <ng-content />
    </view>
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    .enter {
      align-self: stretch;
      gap: 12px;
    }
  `,
})
export class UiEnter implements OnInit {
  readonly delayMs = input(0);

  protected readonly opacity = new Animated.Value(0);
  protected readonly translateY = new Animated.Value(10);

  ngOnInit(): void {
    const delay = this.delayMs();
    Animated.parallel([
      Animated.timing(this.opacity, {
        toValue: 1,
        duration: 380,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(this.translateY, {
        toValue: 0,
        duration: 380,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }
}
