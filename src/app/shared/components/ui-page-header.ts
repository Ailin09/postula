import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

/** Brand mark + page title + short supporting line. */
@Component({
  selector: 'ui-page-header',
  imports: [Text, View],
  template: `
    <view class="header">
      <text class="brand">POSTULA</text>
      <text class="title">{{ title() }}</text>
      @if (description()) {
        <text class="description">{{ description() }}</text>
      }
    </view>
  `,
  styles: `
    .header {
      gap: 6px;
      margin-bottom: 4px;
    }
    .brand {
      color: var(--postula-accent, #f2a04a);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 2px;
    }
    .title {
      color: var(--postula-text, #f6f1e8);
      font-size: 28px;
      font-weight: 700;
      line-height: 34px;
    }
    .description {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 15px;
      line-height: 21px;
      margin-top: 2px;
    }
  `,
})
export class UiPageHeader {
  readonly title = input.required<string>();
  readonly description = input('');
}
