import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

/** Brand + page title + supporting sentence for tab stubs. */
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
      gap: 8px;
      margin-bottom: 8px;
    }
    .brand {
      color: var(--postula-accent, #f2a04a);
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 1.2px;
    }
    .title {
      color: var(--postula-text, #f6f1e8);
      font-size: 28px;
      font-weight: 700;
    }
    .description {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 16px;
      line-height: 22px;
    }
  `,
})
export class UiPageHeader {
  readonly title = input.required<string>();
  readonly description = input('');
}
