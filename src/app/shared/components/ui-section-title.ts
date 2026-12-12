import { Component, input } from '@angular/core';
import { Text } from '@ng-native/components';

@Component({
  selector: 'ui-section-title',
  imports: [Text],
  template: `<text class="section">{{ label() }}</text>`,
  styles: `
    .section {
      color: #f6f1e8;
      font-size: 18px;
      font-weight: 700;
      margin-top: 16px;
      margin-bottom: 4px;
      letter-spacing: 0.2px;
    }
  `,
})
export class UiSectionTitle {
  readonly label = input.required<string>();
}
