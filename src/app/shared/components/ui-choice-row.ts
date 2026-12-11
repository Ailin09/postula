import { Component, input, model } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';

export interface UiChoice {
  readonly value: string;
  readonly label: string;
}

/** Accessible single-choice chip row (≥48dp targets). */
@Component({
  selector: 'ui-choice-row',
  imports: [Pressable, Text, View],
  template: `
    <view class="wrap" accessibilityRole="radiogroup">
      <text class="label">{{ label() }}</text>
      <view class="row">
        @for (opt of options(); track opt.value) {
          <pressable
            class="chip"
            [class.selected]="value() === opt.value"
            accessibilityRole="radio"
            [accessibilityLabel]="opt.label"
            [accessibilityState]="{ selected: value() === opt.value }"
            (press)="value.set(opt.value)"
          >
            <text
              class="chip-label"
              [class.chip-label-selected]="value() === opt.value"
              >{{ opt.label }}</text
            >
          </pressable>
        }
      </view>
    </view>
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    .wrap {
      gap: 8px;
    }
    .label {
      color: var(--postula-text, #f6f1e8);
      font-size: 16px;
      font-weight: 600;
    }
    .row {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 8px;
    }
    .chip {
      min-height: 48px;
      padding: 10px 14px;
      border-radius: 10px;
      border-width: 1px;
      border-color: var(--postula-border, #45474b);
      background-color: var(--postula-surface, #292b30);
      justify-content: center;
    }
    .selected {
      border-color: var(--postula-accent, #f2a04a);
      background-color: var(--postula-surface-secondary, #34363c);
    }
    .chip-label {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 14px;
      font-weight: 600;
    }
    .chip-label-selected {
      color: var(--postula-accent, #f2a04a);
    }
  `,
})
export class UiChoiceRow {
  readonly label = input.required<string>();
  readonly options = input.required<readonly UiChoice[]>();
  readonly value = model.required<string>();
}
