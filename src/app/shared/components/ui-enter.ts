import { Component, OnInit, input } from '@angular/core';
import { View } from '@ng-native/components';
import { Animated, AnimatedStyle, Easing } from '@ng-native/components/animations';
import { motion } from '../../core/theme/motion.ts';

/**
 * Short screen / list enter (RN Animated, useNativeDriver).
 * OS-feel: ~220ms, small rise — not a long web fade/rise.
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
  /** Stagger delay in ms (prefer staggerDelay() from motion tokens). */
  readonly delayMs = input(0);

  protected readonly opacity = new Animated.Value(0);
  protected readonly translateY = new Animated.Value(motion.enterY);
  protected readonly scale = new Animated.Value(motion.enterScaleFrom);

  ngOnInit(): void {
    const delay = Math.min(Math.max(this.delayMs(), 0), 200);
    const duration = motion.enterMs;
    const easing = Easing.out(Easing.cubic);
    Animated.parallel([
      Animated.timing(this.opacity, {
        toValue: 1,
        duration,
        delay,
        easing,
        useNativeDriver: true,
      }),
      Animated.timing(this.translateY, {
        toValue: 0,
        duration,
        delay,
        easing,
        useNativeDriver: true,
      }),
      Animated.timing(this.scale, {
        toValue: 1,
        duration,
        delay,
        easing,
        useNativeDriver: true,
      }),
    ]).start();
  }
}
