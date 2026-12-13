import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { NgIcon } from '@ng-native/icons';
import { lucideMessageCircle } from '@ng-icons/lucide';

/**
 * Clear WhatsApp share CTA — label + icon, ≥48dp hit target.
 */
@Component({
  selector: 'ui-whatsapp-share-button',
  imports: [NgIcon, Pressable, Text, View],
  template: `
    <pressable
      class="btn"
      accessibilityRole="button"
      [accessibilityLabel]="accessibilityLabel()"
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
}
