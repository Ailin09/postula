import { Component, OnInit, input } from '@angular/core';
import { View } from '@ng-native/components';
import { Animated, AnimatedStyle, Easing } from '@ng-native/components/animations';

/**
 * Screen / list-item enter via RN Animated (useNativeDriver).
 * CSS keyframes alone were not felt on device; this path matches button press motion.
 */
@Component({
  selector: 'ui-enter',
  imports: [View, AnimatedStyle],
  template: `
    <view
      class="enter"
      [animatedStyle]="{
        opacity: this.opacity,
        transform: [{ translateY: this.translateY }, { scale: this.scale }],
      }"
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
  /** Stagger delay in ms (e.g. index * 80). Capped in ngOnInit. */
  readonly delayMs = input(0);

  protected readonly opacity = new Animated.Value(0);
  protected readonly translateY = new Animated.Value(36);
  protected readonly scale = new Animated.Value(0.94);

  ngOnInit(): void {
    const delay = Math.min(Math.max(this.delayMs(), 0), 800);
    Animated.parallel([
      Animated.timing(this.opacity, {
        toValue: 1,
        duration: 720,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(this.translateY, {
        toValue: 0,
        duration: 720,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(this.scale, {
        toValue: 1,
        duration: 720,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }
}
