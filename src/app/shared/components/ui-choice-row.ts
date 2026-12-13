import { Component, input, model } from '@angular/core';
import { Pressable, ScrollView, Text, View } from '@ng-native/components';

export interface UiChoice {
  readonly value: string;
  readonly label: string;
}

export type UiChoiceLayout = 'wrap' | 'scroll' | 'grid';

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
                class="chip"
                [class.chip-scroll]="true"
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
      color: #f6f1e8;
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
    @keyframes postula-chip-in {
      from {
        transform: scale(0.92);
        opacity: 0.7;
      }
      to {
        transform: scale(1);
        opacity: 1;
      }
    }
    .chip {
      min-height: 44px;
      padding: 10px 14px;
      border-radius: 22px;
      border-width: 1px;
      border-color: #3a3c41;
      background-color: #292b30;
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
      border-radius: 12px;
    }
    .selected {
      border-color: #f2a04a;
      background-color: #34363c;
      animation: postula-chip-in 180ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .chip-label {
      color: #b8b5ae;
      font-size: 14px;
      font-weight: 600;
      text-align: center;
    }
    .chip-label-selected {
      color: #f2a04a;
    }
  `,
})
export class UiChoiceRow {
  readonly label = input.required<string>();
  readonly options = input.required<readonly UiChoice[]>();
  readonly value = model.required<string>();
  readonly layout = input<UiChoiceLayout>('wrap');
}
