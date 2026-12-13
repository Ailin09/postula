import { Component, computed, input, model, output, signal } from '@angular/core';
import {
  Modal,
  Pressable,
  SafeAreaProvider,
  SafeAreaView,
  Text,
  View,
} from '@ng-native/components';
import { Animated, AnimatedStyle, Easing } from '@ng-native/components/animations';
import { DateTimePicker } from '@ng-native/expo';
import { nativePlatform } from '@ng-native/fabric';
import { motion } from '../../core/theme/motion.ts';
import {
  parseFriendlyDate,
  parseFriendlyDateTime,
  toFriendlyDate,
  toFriendlyDateTime,
} from '../utils/datetime.ts';

export type UiDateMode = 'date' | 'time' | 'datetime';

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function toLocalDateString(d: Date): string {
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function toLocalTimeString(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toLocalDateTimeString(d: Date): string {
  return `${toLocalDateString(d)} ${toLocalTimeString(d)}`;
}

function parseValue(raw: string, mode: UiDateMode): Date {
  const trimmed = raw.trim();
  if (trimmed) {
    if (mode === 'datetime') {
      const iso = parseFriendlyDateTime(trimmed);
      if (iso) {
        return new Date(iso);
      }
    } else if (mode === 'date') {
      const iso = parseFriendlyDate(trimmed);
      if (iso) {
        return new Date(iso);
      }
    } else if (mode === 'time') {
      const m = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
      if (m) {
        const d = new Date();
        d.setHours(Number(m[1]), Number(m[2]), 0, 0);
        return d;
      }
    }
  }
  const fallback = new Date();
  if (mode !== 'time') {
    fallback.setDate(fallback.getDate() + (mode === 'datetime' ? 1 : 0));
  }
  fallback.setHours(10, 0, 0, 0);
  return fallback;
}

/**
 * Native calendar / clock field (no typed ISO).
 * - Android: system dialog via DateTimePickerAndroid.open
 * - iOS: system DateTimePicker in a sheet (displayIOS spinner)
 * Display stays DD/MM/AAAA (+ HH:mm).
 */
@Component({
  selector: 'ui-date-field',
  imports: [
    DateTimePicker,
    Modal,
    Pressable,
    SafeAreaProvider,
    SafeAreaView,
    Text,
    View,
    AnimatedStyle,
  ],
  template: `
    <view class="field">
      <text class="label">{{ label() }}</text>
      <pressable
        class="trigger"
        accessibilityRole="button"
        [accessibilityLabel]="label() + ', ' + (display() || placeholder())"
        [animatedStyle]="{ transform: [{ scale: this.triggerScale }] }"
        (pressIn)="onTriggerIn()"
        (pressOut)="onTriggerOut()"
        (press)="open()"
      >
        <view class="trigger-copy">
          <text class="trigger-text" [class.placeholder]="!display()">{{
            display() || placeholder()
          }}</text>
          <text class="trigger-caption">{{ triggerCaption() }}</text>
        </view>
        <text class="trigger-affordance">▼</text>
      </pressable>
      @if (error()) {
        <text class="error">{{ error() }}</text>
      } @else if (hint()) {
        <text class="hint">{{ hint() }}</text>
      }
    </view>

    @if (iosOpen()) {
      <modal
        [visible]="true"
        animationType="slide"
        [transparent]="true"
        backdropColor="#00000088"
        (requestClose)="closeIos()"
      >
        <safe-area-provider [reportInsets]="false" class="fill">
          <safe-area-view class="fill" [edges]="['bottom']">
            <pressable
              class="backdrop"
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              (press)="closeIos()"
            />
            <view class="sheet">
              <text class="sheet-title">{{ iosTitle() }}</text>
              <date-time-picker
                class="picker"
                [mode]="iosPickerMode()"
                displayIOS="spinner"
                themeVariant="dark"
                accentColor="#F2A04A"
                textColor="#F6F1E8"
                locale="es_AR"
                [minuteInterval]="5"
                [date]="iosDraft()"
                (change)="onIosChange($event)"
              />
              <pressable
                class="primary"
                accessibilityRole="button"
                accessibilityLabel="Usar esta fecha"
                (press)="confirmIos()"
              >
                <text class="primary-text">Usar esta fecha</text>
              </pressable>
              <pressable
                class="ghost"
                accessibilityRole="button"
                accessibilityLabel="Cancelar"
                (press)="closeIos()"
              >
                <text class="ghost-text">Cancelar</text>
              </pressable>
            </view>
          </safe-area-view>
        </safe-area-provider>
      </modal>
    }
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    .field {
      gap: 8px;
    }
    .label {
      color: #f6f1e8;
      font-size: 15px;
      font-weight: 600;
      letter-spacing: 0.2px;
    }
    .trigger {
      min-height: 56px;
      padding: 12px 16px;
      border-radius: 14px;
      border-width: 1px;
      border-color: #3a3c41;
      background-color: #2a2c31;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
    .trigger-copy {
      flex: 1;
      gap: 2px;
      padding-right: 12px;
    }
    .trigger-text {
      color: #f6f1e8;
      font-size: 17px;
      font-weight: 600;
    }
    .placeholder {
      color: #8a8780;
      font-weight: 500;
    }
    .trigger-caption {
      color: #b8b5ae;
      font-size: 13px;
    }
    .trigger-affordance {
      color: #f2a04a;
      font-size: 12px;
      font-weight: 700;
      padding: 8px;
    }
    .hint {
      color: #b8b5ae;
      font-size: 13px;
      line-height: 18px;
    }
    .error {
      color: #e47777;
      font-size: 13px;
    }
    .fill {
      flex: 1;
    }
    .backdrop {
      flex: 1;
    }
    .sheet {
      background-color: #1e2024;
      border-top-left-radius: 22px;
      border-top-right-radius: 22px;
      border-width: 1px;
      border-color: #3a3c41;
      padding: 20px 16px 28px;
      gap: 14px;
    }
    .sheet-title {
      color: #f6f1e8;
      font-size: 18px;
      font-weight: 700;
    }
    .picker {
      align-self: stretch;
      min-height: 180px;
    }
    .primary {
      min-height: 54px;
      border-radius: 28px;
      background-color: #f2a04a;
      align-items: center;
      justify-content: center;
    }
    .primary-text {
      color: #17191d;
      font-size: 16px;
      font-weight: 700;
    }
    .ghost {
      min-height: 48px;
      align-items: center;
      justify-content: center;
    }
    .ghost-text {
      color: #b8b5ae;
      font-size: 15px;
    }
  `,
})
export class UiDateField {
  readonly label = input.required<string>();
  readonly value = model('');
  readonly mode = input<UiDateMode>('date');
  readonly hint = input('');
  readonly error = input('');
  readonly placeholder = input('Elegí en el calendario');
  readonly changed = output<string>();

  protected readonly iosOpen = signal(false);
  protected readonly iosDraft = signal(new Date());
  protected readonly iosStep = signal<'date' | 'time'>('date');
  protected readonly isAndroid = nativePlatform() === 'android';
  protected readonly triggerScale = new Animated.Value(1);

  protected readonly display = computed(() => this.value().trim());

  protected onTriggerIn(): void {
    Animated.timing(this.triggerScale, {
      toValue: motion.pressScaleRow,
      duration: motion.pressInMs,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }

  protected onTriggerOut(): void {
    Animated.spring(this.triggerScale, {
      toValue: 1,
      friction: 8,
      tension: 240,
      useNativeDriver: true,
    }).start();
  }

  protected readonly triggerCaption = computed(() => {
    switch (this.mode()) {
      case 'time':
        return 'Abrí el reloj del sistema';
      case 'datetime':
        return 'Calendario y hora del sistema';
      default:
        return 'Calendario del sistema';
    }
  });

  protected readonly iosTitle = computed(() => {
    if (this.mode() === 'time' || this.iosStep() === 'time') {
      return 'Elegí la hora';
    }
    return 'Elegí la fecha';
  });

  protected readonly iosPickerMode = computed(() => {
    if (this.mode() === 'datetime') {
      return this.iosStep() === 'time' ? 'time' : 'date';
    }
    return this.mode();
  });

  protected open(): void {
    const current = parseValue(this.value(), this.mode());
    if (this.isAndroid) {
      void this.openAndroid(current);
      return;
    }
    this.iosDraft.set(current);
    this.iosStep.set(this.mode() === 'time' ? 'time' : 'date');
    this.iosOpen.set(true);
  }

  protected closeIos(): void {
    this.iosOpen.set(false);
  }

  protected onIosChange(event: { nativeEvent: { timestamp: number } }): void {
    this.iosDraft.set(new Date(event.nativeEvent.timestamp));
  }

  protected confirmIos(): void {
    const draft = this.iosDraft();
    if (this.mode() === 'datetime' && this.iosStep() === 'date') {
      this.iosStep.set('time');
      return;
    }
    this.commit(draft);
    this.closeIos();
  }

  private async openAndroid(current: Date): Promise<void> {
    const mode = this.mode();
    if (mode === 'date') {
      this.openAndroidDialog('date', current, (picked) => this.commit(picked));
      return;
    }
    if (mode === 'time') {
      this.openAndroidDialog('time', current, (picked) => this.commit(picked));
      return;
    }
    // datetime: date dialog, then time dialog
    this.openAndroidDialog('date', current, (datePicked) => {
      this.openAndroidDialog('time', datePicked, (timePicked) => {
        const merged = new Date(
          datePicked.getFullYear(),
          datePicked.getMonth(),
          datePicked.getDate(),
          timePicked.getHours(),
          timePicked.getMinutes(),
          0,
          0,
        );
        this.commit(merged);
      });
    });
  }

  private openAndroidDialog(
    mode: 'date' | 'time',
    value: Date,
    onPicked: (d: Date) => void,
  ): void {
    // Lazy require: a static import pulls Flow sources that Vitest/Node cannot parse.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { DateTimePickerAndroid } = require('@react-native-community/datetimepicker') as {
      DateTimePickerAndroid: {
        open: (props: {
          value: Date;
          mode: 'date' | 'time';
          display: string;
          is24Hour: boolean;
          positiveButton: { label: string; textColor: string };
          negativeButton: { label: string; textColor: string };
          onChange: (event: { type: string }, date?: Date) => void;
        }) => void;
      };
    };
    DateTimePickerAndroid.open({
      value,
      mode,
      display: 'default',
      is24Hour: true,
      positiveButton: { label: 'Listo', textColor: '#F2A04A' },
      negativeButton: { label: 'Cancelar', textColor: '#B8B5AE' },
      onChange: (event, date) => {
        if (event.type !== 'set' || !date) {
          return;
        }
        onPicked(date);
      },
    });
  }

  private commit(d: Date): void {
    let next = '';
    switch (this.mode()) {
      case 'time':
        next = toLocalTimeString(d);
        break;
      case 'datetime':
        next = toLocalDateTimeString(d) || toFriendlyDateTime(d.toISOString());
        break;
      default:
        next = toLocalDateString(d) || toFriendlyDate(d.toISOString());
        break;
    }
    this.value.set(next);
    this.changed.emit(next);
  }
}
