import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Animated, AnimatedStyle, Easing } from '@ng-native/components/animations';
import { NgIcon } from '@ng-native/icons';
import { lucideMessageCircle } from '@ng-icons/lucide';
import { motion } from '../../core/theme/motion.ts';

/**
 * Clear WhatsApp share CTA — label + icon, ≥48dp hit target, snappy press.
 */
@Component({
  selector: 'ui-whatsapp-share-button',
  imports: [NgIcon, Pressable, Text, View, AnimatedStyle],
  template: `
    <pressable
      class="btn"
      accessibilityRole="button"
      [accessibilityLabel]="accessibilityLabel()"
      [animatedStyle]="{ transform: [{ scale: this.scale }] }"
      (pressIn)="onPressIn()"
      (pressOut)="onPressOut()"
      (press)="pressed.emit()"
    >
      <view class="row">
        <ng-icon [svg]="icon" [size]="22" color="#17191D" />
        <text class="label">{{ label() }}</text>
      </view>
    </pressable>
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    .btn {
      min-height: 54px;
      padding: 14px 18px;
      border-radius: 28px;
      background-color: #25d366;
      border-width: 2px;
      border-color: #25d366;
      align-items: center;
      justify-content: center;
    }
    .row {
      flex-direction: row;
      align-items: center;
      gap: 10px;
    }
    .label {
      color: #17191d;
      font-size: 16px;
      font-weight: 700;
    }
  `,
})
export class UiWhatsAppShareButton {
  readonly label = input('Compartir por WhatsApp');
  readonly accessibilityLabel = input(
    'Compartir por WhatsApp el resumen de esta postulación o entrevista',
  );
  readonly pressed = output<void>();
  protected readonly icon = lucideMessageCircle;
  protected readonly scale = new Animated.Value(1);

  protected onPressIn(): void {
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
}
