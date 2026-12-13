import { Component, computed, input, model, output, signal } from '@angular/core';
import {
  Modal,
  Pressable,
  SafeAreaProvider,
  SafeAreaView,
  Text,
  View,
} from '@ng-native/components';
import {
  parseFriendlyDate,
  parseFriendlyDateTime,
  toFriendlyDate,
  toFriendlyDateTime,
} from '../utils/datetime.ts';

export type UiDateMode = 'date' | 'datetime';

interface DayCell {
  readonly key: string;
  readonly day: number | null;
  readonly isoDate: string | null;
  readonly inMonth: boolean;
  readonly selected: boolean;
  readonly today: boolean;
}

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;
const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function toLocalIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Date / date-time field: opens a native-feeling calendar modal (no typed ISO).
 * Display stays DD/MM/AAAA (+ HH:mm). Value model is the same friendly string
 * used by validation / save converters.
 */
@Component({
  selector: 'ui-date-field',
  imports: [Modal, Pressable, SafeAreaProvider, SafeAreaView, Text, View],
  template: `
    <view class="field">
      <text class="label">{{ label() }}</text>
      <pressable
        class="trigger"
        accessibilityRole="button"
        [accessibilityLabel]="label() + ', ' + (display() || 'elegir fecha')"
        (press)="open()"
      >
        <text class="trigger-text" [class.placeholder]="!display()">{{
          display() || placeholder()
        }}</text>
        <text class="trigger-icon">Fecha</text>
      </pressable>
      @if (error()) {
        <text class="error">{{ error() }}</text>
      } @else if (hint()) {
        <text class="hint">{{ hint() }}</text>
      }
    </view>

    @if (openPicker()) {
      <modal
        [visible]="true"
        animationType="fade"
        [transparent]="true"
        backdropColor="#00000099"
        (requestClose)="close()"
      >
        <safe-area-provider [reportInsets]="false" class="fill">
          <safe-area-view class="fill" [edges]="['bottom']">
            <pressable class="backdrop" accessibilityRole="button" accessibilityLabel="Cerrar" (press)="close()" />
            <view class="sheet sheet-enter">
              <text class="sheet-title">{{
                step() === 'date' ? 'Elegí la fecha' : 'Elegí la hora'
              }}</text>

              @if (step() === 'date') {
                <view class="month-nav">
                  <pressable class="nav-btn" accessibilityRole="button" accessibilityLabel="Mes anterior" (press)="prevMonth()">
                    <text class="nav-label">‹</text>
                  </pressable>
                  <text class="month-label">{{ monthLabel() }}</text>
                  <pressable class="nav-btn" accessibilityRole="button" accessibilityLabel="Mes siguiente" (press)="nextMonth()">
                    <text class="nav-label">›</text>
                  </pressable>
                </view>

                <view class="week-row">
                  @for (w of weekdays; track w) {
                    <text class="weekday">{{ w }}</text>
                  }
                </view>

                <view class="grid">
                  @for (cell of dayCells(); track cell.key) {
                    @if (cell.inMonth && cell.isoDate) {
                      <pressable
                        class="day"
                        [class.day-selected]="cell.selected"
                        [class.day-today]="cell.today && !cell.selected"
                        accessibilityRole="button"
                        [accessibilityLabel]="'Día ' + cell.day"
                        [accessibilityState]="{ selected: cell.selected }"
                        (press)="selectDay(cell.isoDate!)"
                      >
                        <text
                          class="day-text"
                          [class.day-text-selected]="cell.selected"
                          >{{ cell.day }}</text
                        >
                      </pressable>
                    } @else {
                      <view class="day day-empty" />
                    }
                  }
                </view>

                <pressable class="primary" accessibilityRole="button" accessibilityLabel="Confirmar fecha" (press)="confirmDate()">
                  <text class="primary-text">{{
                    mode() === 'datetime' ? 'Continuar' : 'Usar esta fecha'
                  }}</text>
                </pressable>
              } @else {
                <view class="time-block">
                  <view class="time-col">
                    <text class="time-caption">Hora</text>
                    <view class="stepper">
                      <pressable class="step-btn" accessibilityRole="button" accessibilityLabel="Bajar hora" (press)="bumpHour(-1)">
                        <text class="step-label">−</text>
                      </pressable>
                      <text class="time-value">{{ pad(hour()) }}</text>
                      <pressable class="step-btn" accessibilityRole="button" accessibilityLabel="Subir hora" (press)="bumpHour(1)">
                        <text class="step-label">+</text>
                      </pressable>
                    </view>
                  </view>
                  <text class="time-sep">:</text>
                  <view class="time-col">
                    <text class="time-caption">Minutos</text>
                    <view class="stepper">
                      <pressable class="step-btn" accessibilityRole="button" accessibilityLabel="Bajar minutos" (press)="bumpMinute(-5)">
                        <text class="step-label">−</text>
                      </pressable>
                      <text class="time-value">{{ pad(minute()) }}</text>
                      <pressable class="step-btn" accessibilityRole="button" accessibilityLabel="Subir minutos" (press)="bumpMinute(5)">
                        <text class="step-label">+</text>
                      </pressable>
                    </view>
                  </view>
                </view>
                <pressable class="secondary" accessibilityRole="button" accessibilityLabel="Volver a la fecha" (press)="step.set('date')">
                  <text class="secondary-text">Volver a la fecha</text>
                </pressable>
                <pressable class="primary" accessibilityRole="button" accessibilityLabel="Confirmar fecha y hora" (press)="confirmDateTime()">
                  <text class="primary-text">Usar fecha y hora</text>
                </pressable>
              }

              <pressable class="ghost" accessibilityRole="button" accessibilityLabel="Cancelar" (press)="close()">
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
    }
    .trigger {
      min-height: 52px;
      padding: 14px 14px;
      border-radius: 12px;
      border-width: 1px;
      border-color: #3a3c41;
      background-color: #292b30;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
    .trigger-text {
      color: #f6f1e8;
      font-size: 16px;
      flex: 1;
    }
    .placeholder {
      color: #8a8780;
    }
    .trigger-icon {
      color: #f2a04a;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.5px;
      margin-left: 8px;
    }
    .hint {
      color: #b8b5ae;
      font-size: 13px;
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
    @keyframes postula-sheet-up {
      from {
        opacity: 0.55;
        transform: translateY(56px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    .sheet {
      background-color: #1e2024;
      border-top-left-radius: 20px;
      border-top-right-radius: 20px;
      border-width: 1px;
      border-color: #3a3c41;
      padding: 20px 16px 28px;
      gap: 12px;
    }
    .sheet-enter {
      animation: postula-sheet-up 440ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .sheet-title {
      color: #f6f1e8;
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 4px;
    }
    .month-nav {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
    .nav-btn {
      min-width: 48px;
      min-height: 48px;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      background-color: #292b30;
    }
    .nav-label {
      color: #f2a04a;
      font-size: 28px;
      font-weight: 300;
    }
    .month-label {
      color: #f6f1e8;
      font-size: 16px;
      font-weight: 700;
    }
    .week-row {
      flex-direction: row;
    }
    .weekday {
      width: 14.28%;
      text-align: center;
      color: #b8b5ae;
      font-size: 13px;
      font-weight: 600;
      padding-bottom: 6px;
    }
    .grid {
      flex-direction: row;
      flex-wrap: wrap;
    }
    .day {
      width: 14.28%;
      min-height: 48px;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
    }
    .day-empty {
      min-height: 48px;
    }
    @keyframes postula-day-pop {
      from {
        transform: scale(0.86);
      }
      to {
        transform: scale(1);
      }
    }
    .day-selected {
      background-color: #f2a04a;
      animation: postula-day-pop 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .day-today {
      border-width: 1px;
      border-color: #f2a04a;
    }
    .day-text {
      color: #f6f1e8;
      font-size: 16px;
      font-weight: 600;
    }
    .day-text-selected {
      color: #17191d;
    }
    .time-block {
      flex-direction: row;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 12px 0;
    }
    .time-col {
      align-items: center;
      gap: 8px;
    }
    .time-caption {
      color: #b8b5ae;
      font-size: 13px;
      font-weight: 600;
    }
    .stepper {
      flex-direction: row;
      align-items: center;
      gap: 10px;
    }
    .step-btn {
      min-width: 48px;
      min-height: 48px;
      border-radius: 12px;
      background-color: #292b30;
      border-width: 1px;
      border-color: #3a3c41;
      align-items: center;
      justify-content: center;
    }
    .step-label {
      color: #f2a04a;
      font-size: 22px;
      font-weight: 700;
    }
    .time-value {
      color: #f6f1e8;
      font-size: 28px;
      font-weight: 700;
      min-width: 48px;
      text-align: center;
    }
    .time-sep {
      color: #f6f1e8;
      font-size: 28px;
      font-weight: 700;
      margin-top: 18px;
    }
    .primary {
      min-height: 52px;
      border-radius: 28px;
      background-color: #f2a04a;
      align-items: center;
      justify-content: center;
      margin-top: 8px;
    }
    .primary-text {
      color: #17191d;
      font-size: 16px;
      font-weight: 700;
    }
    .secondary {
      min-height: 48px;
      border-radius: 28px;
      border-width: 1px;
      border-color: #f6f1e8;
      align-items: center;
      justify-content: center;
    }
    .secondary-text {
      color: #f6f1e8;
      font-size: 15px;
      font-weight: 600;
    }
    .ghost {
      min-height: 44px;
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

  protected readonly openPicker = signal(false);
  protected readonly step = signal<'date' | 'time'>('date');
  protected readonly cursor = signal(startOfDay(new Date()));
  protected readonly selectedDay = signal<Date | null>(null);
  protected readonly hour = signal(10);
  protected readonly minute = signal(0);
  protected readonly weekdays = WEEKDAYS;

  protected readonly display = computed(() => this.value().trim());

  protected readonly monthLabel = computed(() => {
    const c = this.cursor();
    return `${MONTHS_ES[c.getMonth()]} ${c.getFullYear()}`;
  });

  protected readonly dayCells = computed((): DayCell[] => {
    const c = this.cursor();
    const year = c.getFullYear();
    const month = c.getMonth();
    const first = new Date(year, month, 1);
    // Monday-first: JS getDay() Sun=0 → shift
    const startPad = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const selected = this.selectedDay();
    const todayIso = toLocalIsoDate(new Date());
    const cells: DayCell[] = [];
    for (let i = 0; i < startPad; i++) {
      cells.push({
        key: `e-${i}`,
        day: null,
        isoDate: null,
        inMonth: false,
        selected: false,
        today: false,
      });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const iso = toLocalIsoDate(date);
      const isSelected =
        selected != null && toLocalIsoDate(selected) === iso;
      cells.push({
        key: iso,
        day: d,
        isoDate: iso,
        inMonth: true,
        selected: isSelected,
        today: iso === todayIso,
      });
    }
    while (cells.length % 7 !== 0) {
      cells.push({
        key: `t-${cells.length}`,
        day: null,
        isoDate: null,
        inMonth: false,
        selected: false,
        today: false,
      });
    }
    return cells;
  });

  protected pad(n: number): string {
    return n < 10 ? `0${n}` : String(n);
  }

  protected open(): void {
    this.hydrateFromValue();
    this.step.set('date');
    this.openPicker.set(true);
  }

  protected close(): void {
    this.openPicker.set(false);
  }

  private hydrateFromValue(): void {
    const raw = this.value().trim();
    let d: Date | null = null;
    if (this.mode() === 'datetime' && raw) {
      const iso = parseFriendlyDateTime(raw);
      if (iso) {
        d = new Date(iso);
      }
    } else if (raw) {
      const iso = parseFriendlyDate(raw);
      if (iso) {
        d = new Date(iso);
      }
    }
    if (!d || Number.isNaN(d.getTime())) {
      d = new Date();
      d.setHours(10, 0, 0, 0);
    }
    this.cursor.set(startOfDay(d));
    this.selectedDay.set(startOfDay(d));
    this.hour.set(d.getHours());
    this.minute.set(Math.round(d.getMinutes() / 5) * 5 % 60);
  }

  protected prevMonth(): void {
    const c = this.cursor();
    this.cursor.set(new Date(c.getFullYear(), c.getMonth() - 1, 1));
  }

  protected nextMonth(): void {
    const c = this.cursor();
    this.cursor.set(new Date(c.getFullYear(), c.getMonth() + 1, 1));
  }

  protected selectDay(iso: string): void {
    const [y, m, d] = iso.split('-').map(Number);
    this.selectedDay.set(new Date(y, m - 1, d));
  }

  protected confirmDate(): void {
    const sel = this.selectedDay();
    if (!sel) {
      return;
    }
    if (this.mode() === 'datetime') {
      this.step.set('time');
      return;
    }
    const friendly = toFriendlyDate(sel.toISOString());
    // Prefer local construction to avoid UTC shift from midday ISO
    const local = `${this.pad(sel.getDate())}/${this.pad(sel.getMonth() + 1)}/${sel.getFullYear()}`;
    this.value.set(local || friendly);
    this.changed.emit(this.value());
    this.close();
  }

  protected bumpHour(delta: number): void {
    this.hour.set((this.hour() + delta + 24) % 24);
  }

  protected bumpMinute(delta: number): void {
    let m = this.minute() + delta;
    while (m < 0) {
      m += 60;
    }
    this.minute.set(m % 60);
  }

  protected confirmDateTime(): void {
    const sel = this.selectedDay();
    if (!sel) {
      return;
    }
    const composed = new Date(
      sel.getFullYear(),
      sel.getMonth(),
      sel.getDate(),
      this.hour(),
      this.minute(),
      0,
      0,
    );
    const local = `${this.pad(composed.getDate())}/${this.pad(composed.getMonth() + 1)}/${composed.getFullYear()} ${this.pad(composed.getHours())}:${this.pad(composed.getMinutes())}`;
    this.value.set(local || toFriendlyDateTime(composed.toISOString()));
    this.changed.emit(this.value());
    this.close();
  }
}
