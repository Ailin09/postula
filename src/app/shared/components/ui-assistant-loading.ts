import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

/**
 * Calm branded loading — soft amber pulse bar, not a spinner circus.
 * Motion: CSS keyframes (Angular Native compiles component CSS animations).
 */
@Component({
  selector: 'ui-assistant-loading',
  imports: [Text, View],
  template: `
    <view
      class="wrap"
      accessibilityRole="progressbar"
      [accessibilityLabel]="title()"
      accessibilityLiveRegion="polite"
    >
      <view class="bar-track">
        <view class="bar-fill" />
      </view>
      <text class="title">{{ title() }}</text>
      @if (message()) {
        <text class="message">{{ message() }}</text>
      }
    </view>
  `,
  styles: `
    :host {
      align-self: stretch;
    }
    @keyframes postula-pulse {
      0%,
      100% {
        opacity: 0.45;
        transform: translateX(-28%);
      }
      50% {
        opacity: 1;
        transform: translateX(28%);
      }
    }
    .wrap {
      gap: 10px;
      padding: 18px 16px;
      border-radius: 14px;
      background-color: #1e2024;
      border-width: 1px;
      border-color: #3a3c41;
      animation: postula-enter-soft 500ms ease-out both;
    }
    @keyframes postula-enter-soft {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    .bar-track {
      height: 5px;
      border-radius: 3px;
      background-color: #292b30;
      overflow: hidden;
    }
    .bar-fill {
      height: 5px;
      border-radius: 3px;
      background-color: #f2a04a;
      width: 55%;
      animation: postula-pulse 1.4s ease-in-out infinite;
    }
    .title {
      color: #f6f1e8;
      font-size: 16px;
      font-weight: 600;
    }
    .message {
      color: #b8b5ae;
      font-size: 14px;
      line-height: 20px;
    }
  `,
})
export class UiAssistantLoading {
  readonly title = input('Cargando tus datos');
  readonly message = input('Un momento, estoy preparando el resumen…');
}
