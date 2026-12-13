import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

@Component({
  selector: 'ui-section-title',
  imports: [Text, View],
  template: `
    <view class="wrap">
      <text class="label">{{ label() }}</text>
      <view class="rule" />
    </view>
  `,
  styles: `
    :host {
      align-self: stretch;
      margin-top: 6px;
    }
    .wrap {
      gap: 10px;
      padding-top: 4px;
    }
    .label {
      color: #f6f1e8;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 1.4px;
      text-transform: uppercase;
    }
    .rule {
      height: 1px;
      background-color: #3a3c41;
      align-self: stretch;
    }
  `,
})
export class UiSectionTitle {
  readonly label = input.required<string>();
}
