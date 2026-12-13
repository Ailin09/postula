import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text } from '@ng-native/components';
import { Animated, AnimatedStyle, Easing } from '@ng-native/components/animations';
import { motion } from '../../core/theme/motion.ts';

export type UiButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost';

/**
 * CTA control — visually distinct from list rows (ui-card):
 * centered label, filled/outlined pill, no chevron, no left rail.
 * Snappy press scale (OS-feel); CSS :active is easy to miss on device.
 */
@Component({
  selector: 'ui-button',
  imports: [Pressable, Text, AnimatedStyle],
  template: `
    <pressable
      class="btn"
      [class.primary]="variant() === 'primary'"
      [class.secondary]="variant() === 'secondary'"
      [class.destructive]="variant() === 'destructive'"
      [class.ghost]="variant() === 'ghost'"
      [class.disabled]="disabled()"
      [animatedStyle]="{ transform: [{ scale: this.scale }] }"
      accessibilityRole="button"
      [accessibilityLabel]="a11yLabel()"
      [accessibilityState]="{ disabled: disabled() }"
      [disabled]="disabled()"
      (pressIn)="onPressIn()"
      (pressOut)="onPressOut()"
      (press)="onPress()"
    >
      <text
        class="label"
        [class.label-on-accent]="variant() === 'primary'"
        [class.label-destructive]="variant() === 'destructive'"
        [class.label-ghost]="variant() === 'ghost'"
        [class.label-secondary]="variant() === 'secondary'"
        >{{ label() }}</text
      >
    </pressable>
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    .btn {
      min-height: 54px;
      padding: 16px 20px;
      border-radius: 28px;
      align-items: center;
      justify-content: center;
      border-width: 2px;
      border-color: transparent;
    }
    .primary {
      background-color: #f2a04a;
      border-color: #f2a04a;
    }
    .secondary {
      background-color: transparent;
      border-color: #f6f1e8;
    }
    .destructive {
      background-color: transparent;
      border-color: #e47777;
    }
    .ghost {
      background-color: transparent;
      border-color: transparent;
      min-height: 44px;
      padding: 10px 12px;
      border-radius: 10px;
    }
    .disabled {
      opacity: 0.45;
    }
    .label {
      font-size: 16px;
      font-weight: 700;
      color: #f6f1e8;
      text-align: center;
    }
    .label-on-accent {
      color: #17191d;
    }
    .label-secondary {
      color: #f6f1e8;
    }
    .label-destructive {
      color: #e47777;
    }
    .label-ghost {
      color: #b8b5ae;
      font-weight: 500;
    }
  `,
})
export class UiButton {
  readonly label = input.required<string>();
  readonly variant = input<UiButtonVariant>('primary');
  readonly disabled = input(false);
  readonly accessibilityLabel = input<string | undefined>(undefined);
  readonly pressed = output<void>();

  protected readonly scale = new Animated.Value(1);

  protected readonly a11yLabel = computed(
    () => this.accessibilityLabel() ?? this.label(),
  );

  protected onPressIn(): void {
    if (this.disabled()) {
      return;
    }
    Animated.timing(this.scale, {
      toValue: motion.pressScaleButton,
      duration: motion.pressInMs,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }

  protected onPressOut(): void {
    Animated.spring(this.scale, {
      toValue: 1,
      friction: 7,
      tension: 220,
      useNativeDriver: true,
    }).start();
  }

  protected onPress(): void {
    if (!this.disabled()) {
      this.pressed.emit();
    }
  }
}
