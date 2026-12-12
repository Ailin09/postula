import { Component, computed, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { NgIcon } from '@ng-native/icons';
import type { ApplicationStatus } from '../models/application-status.ts';
import { statusMeta } from '../models/status-meta.ts';

/** Status chip: permanent Spanish label + colour + icon (never colour-only). */
@Component({
  selector: 'ui-status-chip',
  imports: [NgIcon, Text, View],
  template: `
    <view
      class="chip"
      accessibilityRole="text"
      [accessibilityLabel]="meta().accessibilityLabel"
    >
      <ng-icon [svg]="meta().iconSvg" [size]="16" [color]="meta().color" />
      <text class="label" [style.color]="meta().color">{{ meta().label }}</text>
    </view>
  `,
  styles: `
    .chip {
      flex-direction: row;
      align-items: center;
      align-self: flex-start;
      gap: 6px;
      min-height: 32px;
      padding: 6px 10px;
      border-radius: 10px;
      background-color: var(--postula-surface-secondary, #34363c);
      border-width: 1px;
      border-color: var(--postula-border, #3a3c41);
    }
    .label {
      font-size: 14px;
      font-weight: 600;
    }
  `,
})
export class UiStatusChip {
  readonly status = input.required<ApplicationStatus>();
  protected readonly meta = computed(() => statusMeta(this.status()));
}
