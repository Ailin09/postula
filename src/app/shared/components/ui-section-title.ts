import { Component, input } from '@angular/core';
import { Text } from '@ng-native/components';

@Component({
  selector: 'ui-section-title',
  imports: [Text],
  template: `<text class="section">{{ label() }}</text>`,
  styles: `
    .section {
      color: var(--postula-text, #f6f1e8);
      font-size: 20px;
      font-weight: 700;
      margin-top: 12px;
      margin-bottom: 2px;
    }
  `,
})
export class UiSectionTitle {
  readonly label = input.required<string>();
}
