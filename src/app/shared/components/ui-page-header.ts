import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { NgIcon } from '@ng-native/icons';
import { postulaMarkSvg } from '../brand/postula-mark.ts';

@Component({
  selector: 'ui-page-header',
  imports: [NgIcon, Text, View],
  template: `
    <view class="header">
      <view class="brand-row" accessibilityRole="header" accessibilityLabel="POSTULA">
        <ng-icon [svg]="mark" [size]="28" color="#F6F1E8" />
        <text class="brand">POSTULA</text>
      </view>
      <text class="title">{{ title() }}</text>
      @if (description()) {
        <text class="description">{{ description() }}</text>
      }
    </view>
  `,
  styles: `
    .header {
      gap: 8px;
      margin-bottom: 4px;
    }
    .brand-row {
      flex-direction: row;
      align-items: center;
      gap: 10px;
      margin-bottom: 2px;
    }
    .brand {
      color: #f2a04a;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 2.5px;
    }
    .title {
      color: #f6f1e8;
      font-size: 28px;
      font-weight: 700;
      line-height: 34px;
    }
    .description {
      color: #b8b5ae;
      font-size: 15px;
      line-height: 21px;
      margin-top: 2px;
    }
  `,
})
export class UiPageHeader {
  readonly title = input.required<string>();
  readonly description = input('');
  protected readonly mark = postulaMarkSvg;
}
