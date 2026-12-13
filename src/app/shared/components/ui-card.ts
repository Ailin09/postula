import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Animated, AnimatedStyle, Easing } from '@ng-native/components/animations';
import { motion } from '../../core/theme/motion.ts';
import type { ApplicationStatus } from '../models/application-status.ts';
import { UiStatusChip } from './ui-status-chip.ts';

/**
 * List row (NOT a CTA button).
 * - Left accent rail + chevron = “abre detalle”
 * - Light press scale (OS row, not web card hover)
 * - Content is View-wrapped (Pressable alone was dropping / hiding text on device)
 */
@Component({
  selector: 'ui-card',
  imports: [Pressable, Text, View, UiStatusChip, AnimatedStyle],
  template: `
    @if (interactive()) {
      <pressable
        class="hit"
        accessibilityRole="button"
        [accessibilityLabel]="a11y()"
        [animatedStyle]="{ transform: [{ scale: this.scale }] }"
        (pressIn)="onPressIn()"
        (pressOut)="onPressOut()"
        (press)="pressed.emit()"
      >
        <view class="row">
          <view class="rail" />
          <view class="body">
            <text class="title">{{ title() }}</text>
            @if (meta()) {
              <text class="meta">{{ meta() }}</text>
            }
            @if (accent()) {
              <text class="accent">{{ accent() }}</text>
            }
            @if (status(); as s) {
              <view class="chip-wrap">
                <ui-status-chip [status]="s" />
              </view>
            }
            @if (badge()) {
              <text class="badge">{{ badge() }}</text>
            }
          </view>
          <text class="chevron">›</text>
        </view>
      </pressable>
    } @else {
      <view class="row" [accessibilityLabel]="a11y()">
        <view class="rail" />
        <view class="body">
          <text class="title">{{ title() }}</text>
          @if (meta()) {
            <text class="meta">{{ meta() }}</text>
          }
          @if (accent()) {
            <text class="accent">{{ accent() }}</text>
          }
          @if (status(); as s) {
            <view class="chip-wrap">
              <ui-status-chip [status]="s" />
            </view>
          }
          @if (badge()) {
            <text class="badge">{{ badge() }}</text>
          }
        </view>
      </view>
    }
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    .hit {
      align-self: stretch;
    }
    .row {
      flex-direction: row;
      align-items: center;
      min-height: 80px;
      padding: 16px 14px 16px 0;
      border-radius: 16px;
      background-color: #2a2c31;
      border-width: 1px;
      border-color: #3a3c41;
      overflow: hidden;
    }
    .rail {
      width: 4px;
      align-self: stretch;
      background-color: #f2a04a;
      margin-right: 14px;
      border-top-left-radius: 16px;
      border-bottom-left-radius: 16px;
    }
    .body {
      flex: 1;
      gap: 5px;
      padding-right: 8px;
    }
    .title {
      color: #f6f1e8;
      font-size: 17px;
      font-weight: 700;
      letter-spacing: -0.2px;
    }
    .meta {
      color: #b8b5ae;
      font-size: 14px;
      line-height: 20px;
    }
    .accent {
      color: #f2a04a;
      font-size: 13px;
      font-weight: 600;
    }
    .badge {
      color: #f2a04a;
      font-size: 12px;
      font-weight: 700;
      margin-top: 2px;
    }
    .chip-wrap {
      margin-top: 4px;
      align-self: flex-start;
    }
    .chevron {
      color: #8a8780;
      font-size: 28px;
      font-weight: 300;
      padding-right: 4px;
      line-height: 28px;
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

  protected readonly scale = new Animated.Value(1);

  protected readonly a11y = computed(
    () => this.accessibilityLabel() || this.title(),
  );

  protected onPressIn(): void {
    Animated.timing(this.scale, {
      toValue: motion.pressScaleRow,
      duration: motion.pressInMs,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }

  protected onPressOut(): void {
    Animated.spring(this.scale, {
      toValue: 1,
      friction: 8,
      tension: 240,
      useNativeDriver: true,
    }).start();
  }
}
