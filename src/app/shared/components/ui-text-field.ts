import { Component, input, model, output } from '@angular/core';
import { Text, TextInput, View } from '@ng-native/components';

/**
 * Text field with a permanent visible label (never placeholder-only).
 */
@Component({
  selector: 'ui-text-field',
  imports: [Text, TextInput, View],
  template: `
    <view class="field">
      <text class="label" [nativeID]="labelId">{{ label() }}</text>
      <text-input
        class="input"
        [class.invalid]="!!error()"
        [(value)]="value"
        [placeholder]="placeholder()"
        [placeholderTextColor]="'#8a8780'"
        [editable]="!disabled()"
        [disabled]="disabled()"
        [invalid]="!!error()"
        [accessibilityLabel]="label()"
        [accessibilityHint]="hint() || error() || undefined"
        [keyboardType]="keyboardType()"
        [secureTextEntry]="secure()"
        (touch)="blurred.emit()"
      />
      @if (error()) {
        <text class="error" accessibilityRole="text">{{ error() }}</text>
      } @else if (hint()) {
        <text class="hint">{{ hint() }}</text>
      }
    </view>
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    .field {
      gap: 8px;
    }
    .label {
      color: var(--postula-text, #f6f1e8);
      font-size: 15px;
      font-weight: 600;
    }
    .input {
      min-height: 52px;
      padding: 14px 14px;
      border-radius: 14px;
      border-width: 1px;
      border-color: var(--postula-border, #3a3c41);
      background-color: var(--postula-surface, #292b30);
      color: var(--postula-text, #f6f1e8);
      font-size: 16px;
    }
    .input.invalid {
      border-color: var(--postula-alert, #e47777);
    }
    .hint {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 13px;
      line-height: 18px;
    }
    .error {
      color: var(--postula-alert, #e47777);
      font-size: 13px;
      line-height: 18px;
    }
  `,
})
export class UiTextField {
  readonly label = input.required<string>();
  readonly value = model('');
  readonly placeholder = input('');
  readonly hint = input('');
  readonly error = input('');
  readonly disabled = input(false);
  readonly secure = input(false);
  readonly keyboardType = input<
    'default' | 'email-address' | 'numeric' | 'url' | 'phone-pad' | undefined
  >('default');
  readonly blurred = output<void>();

  protected readonly labelId = `ui-field-${Math.random().toString(36).slice(2, 9)}`;
}
