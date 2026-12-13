import { Component, input } from '@angular/core';
import { SafeAreaProvider, SafeAreaView, ScrollView, Text, View } from '@ng-native/components';
import { NgIcon } from '@ng-native/icons';
import { lucideDatabaseZap } from '@ng-icons/lucide';
import { postulaMarkSvg } from '../brand/postula-mark.ts';
import { UiFeedback } from './ui-feedback.ts';

/** Full-screen Spanish gate when expo-sqlite is missing from the native client. */
@Component({
  selector: 'ui-storage-gate',
  imports: [
    NgIcon,
    SafeAreaProvider,
    SafeAreaView,
    ScrollView,
    Text,
    UiFeedback,
    View,
  ],
  template: `
    <safe-area-provider class="fill">
      <safe-area-view class="fill" [edges]="['top', 'bottom']">
        <scroll-view class="scroll">
          <view class="body">
            <view class="brand-row" accessibilityRole="header" accessibilityLabel="POSTULA">
              <ng-icon [svg]="mark" [size]="36" color="#F6F1E8" />
              <text class="brand">POSTULA</text>
            </view>

            <ui-feedback
              kind="error"
              title="Falta SQLite en este cliente"
              [message]="summary"
            />

            <text class="detail" accessibilityRole="text">{{ detail() }}</text>

            <view class="hint-row">
              <ng-icon [svg]="dbIcon" [size]="20" color="#F2A04A" />
              <text class="hint">
                Con emulador o APK nativo la base local funciona; Expo Go solo si trae expo-sqlite (SDK 58).
              </text>
            </view>
          </view>
        </scroll-view>
      </safe-area-view>
    </safe-area-provider>
  `,
  styles: `
    :host,
    .fill {
      flex: 1;
      background-color: var(--postula-bg, #17191d);
    }
    .scroll {
      flex: 1;
    }
    .body {
      gap: 16px;
      padding: 28px 20px 40px;
    }
    .brand-row {
      flex-direction: row;
      align-items: center;
      gap: 12px;
      margin-bottom: 4px;
    }
    .brand {
      color: var(--postula-accent, #f2a04a);
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 3px;
    }
    .detail {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 14px;
      line-height: 21px;
    }
    .hint-row {
      flex-direction: row;
      gap: 10px;
      align-items: flex-start;
      margin-top: 8px;
    }
    .hint {
      flex: 1;
      color: var(--postula-text, #f6f1e8);
      font-size: 14px;
      line-height: 20px;
    }
  `,
  host: { style: 'flex: 1' },
})
export class UiStorageGate {
  readonly detail = input.required<string>();

  protected readonly mark = postulaMarkSvg;
  protected readonly dbIcon = lucideDatabaseZap;
  protected readonly summary =
    'No se puede abrir la base local. Usá un build nativo o actualizá Expo Go.';
}
