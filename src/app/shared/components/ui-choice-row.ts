import { Component, input, model } from '@angular/core';
import { Pressable, ScrollView, Text, View } from '@ng-native/components';

export interface UiChoice {
  readonly value: string;
  readonly label: string;
}

export type UiChoiceLayout = 'wrap' | 'scroll' | 'grid';

/**
 * Single-choice chips (≥48dp).
 * - wrap: short lists that reflow
 * - scroll: many options (status filters) — horizontal, no wrap break
 * - grid: equal-ish tiles (reminder presets) — 3 columns, stable on narrow phones
 */
@Component({
  selector: 'ui-choice-row',
  imports: [Pressable, ScrollView, Text, View],
  template: `
    <view class="wrap" accessibilityRole="radiogroup">
      <text class="label">{{ label() }}</text>

      @if (layout() === 'scroll') {
        <scroll-view
          class="scroll"
          [horizontal]="true"
          [showsHorizontalScrollIndicator]="false"
        >
          <view class="row row-scroll">
            @for (opt of options(); track opt.value) {
              <pressable
                class="chip chip-scroll"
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
        </scroll-view>
      } @else {
        <view class="row" [class.row-grid]="layout() === 'grid'">
          @for (opt of options(); track opt.value) {
            <pressable
              class="chip"
              [class.chip-grid]="layout() === 'grid'"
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
      }
    </view>
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    .wrap {
      gap: 10px;
    }
    .label {
      color: var(--postula-text, #f6f1e8);
      font-size: 15px;
      font-weight: 600;
    }
    .scroll {
      flex-grow: 0;
    }
    .row {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 8px;
    }
    .row-scroll {
      flex-wrap: nowrap;
      padding-right: 8px;
    }
    .row-grid {
      /* three columns via ~31% width chips */
    }
    .chip {
      min-height: 48px;
      padding: 10px 14px;
      border-radius: 10px;
      border-width: 1px;
      border-color: var(--postula-border, #3a3c41);
      background-color: var(--postula-surface, #292b30);
      justify-content: center;
      align-items: center;
    }
    .chip-scroll {
      flex-shrink: 0;
    }
    .chip-grid {
      width: 31%;
      padding: 10px 6px;
      flex-grow: 0;
    }
    .selected {
      border-color: var(--postula-accent, #f2a04a);
      background-color: var(--postula-surface-secondary, #34363c);
    }
    .chip-label {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 14px;
      font-weight: 600;
      text-align: center;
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
  readonly layout = input<UiChoiceLayout>('wrap');
}
