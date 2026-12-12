import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text } from '@ng-native/components';

export type UiButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost';

/**
 * Accessible button ≥48dp. Primary uses accent; secondary is outlined;
 * destructive uses alert; ghost is text-only for low-emphasis actions.
 */
@Component({
  selector: 'ui-button',
  imports: [Pressable, Text],
  template: `
    <pressable
      class="btn"
      [class.primary]="variant() === 'primary'"
      [class.secondary]="variant() === 'secondary'"
      [class.destructive]="variant() === 'destructive'"
      [class.ghost]="variant() === 'ghost'"
      [class.disabled]="disabled()"
      accessibilityRole="button"
      [accessibilityLabel]="a11yLabel()"
      [accessibilityState]="{ disabled: disabled() }"
      [disabled]="disabled()"
      (press)="onPress()"
    >
      <text
        class="label"
        [class.label-on-accent]="variant() === 'primary'"
        [class.label-destructive]="variant() === 'destructive'"
        [class.label-ghost]="variant() === 'ghost'"
        >{{ label() }}</text
      >
    </pressable>
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    .btn {
      min-height: 52px;
      padding: 14px 18px;
      border-radius: 14px;
      align-items: center;
      justify-content: center;
      border-width: 1px;
      border-color: transparent;
    }
    .primary {
      background-color: var(--postula-accent, #f2a04a);
      border-color: var(--postula-accent, #f2a04a);
    }
    .secondary {
      background-color: var(--postula-surface, #292b30);
      border-color: var(--postula-border, #3a3c41);
    }
    .destructive {
      background-color: transparent;
      border-color: var(--postula-alert, #e47777);
    }
    .ghost {
      background-color: transparent;
      border-color: transparent;
      min-height: 48px;
      padding: 10px 12px;
    }
    .disabled {
      opacity: 0.45;
    }
    .label {
      font-size: 16px;
      font-weight: 600;
      color: var(--postula-text, #f6f1e8);
      text-align: center;
    }
    .label-on-accent {
      color: #17191d;
    }
    .label-destructive {
      color: var(--postula-alert, #e47777);
    }
    .label-ghost {
      color: var(--postula-text-secondary, #b8b5ae);
      font-weight: 500;
    }
  `,
})
export class UiButton {
  readonly label = input.required<string>();
  readonly variant = input<UiButtonVariant>('primary');
  readonly disabled = input(false);
  readonly accessibilityLabel = input<string | undefined>(undefined);
  readonly pressed = output<void>();

  protected readonly a11yLabel = computed(
    () => this.accessibilityLabel() ?? this.label(),
  );

  protected onPress(): void {
    if (!this.disabled()) {
      this.pressed.emit();
    }
  }
}
