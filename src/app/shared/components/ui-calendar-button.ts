import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { NgIcon } from '@ng-native/icons';
import { lucideCalendarPlus } from '@ng-icons/lucide';

/**
 * Google Calendar CTA — label + icon, ≥48dp hit target.
 */
@Component({
  selector: 'ui-calendar-button',
  imports: [NgIcon, Pressable, Text, View],
  template: `
    <pressable
      class="btn"
      accessibilityRole="button"
      [accessibilityLabel]="accessibilityLabel()"
      (press)="pressed.emit()"
    >
      <view class="row">
        <ng-icon [svg]="icon" [size]="22" color="#F6F1E8" />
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
      background-color: transparent;
      border-width: 2px;
      border-color: #f6f1e8;
      align-items: center;
      justify-content: center;
    }
    .row {
      flex-direction: row;
      align-items: center;
      gap: 10px;
    }
    .label {
      color: #f6f1e8;
      font-size: 16px;
      font-weight: 700;
    }
  `,
})
export class UiCalendarButton {
  readonly label = input('Agregar a Google Calendar');
  readonly accessibilityLabel = input(
    'Agregar esta entrevista a Google Calendar',
  );
  readonly pressed = output<void>();
  protected readonly icon = lucideCalendarPlus;
}
