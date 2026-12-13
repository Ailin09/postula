import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SafeAreaProvider, SafeAreaView, Text, View } from '@ng-native/components';
import { NgIcon } from '@ng-native/icons';
import {
  isSqliteMissingFromBuild,
  SQLITE_MISSING_SHORT_ES,
} from '../../core/database/sqlite-availability.ts';
import { OnboardingService } from '../../core/services/onboarding.service.ts';
import { postulaMarkSvg } from '../../shared/brand/postula-mark.ts';
import { UiAssistantLoading } from '../../shared/components/ui-assistant-loading.ts';
import { UiButton } from '../../shared/components/ui-button.ts';
import { UiEnter } from '../../shared/components/ui-enter.ts';

@Component({
  selector: 'app-onboarding-page',
  imports: [
    NgIcon,
    SafeAreaProvider,
    SafeAreaView,
    Text,
    UiAssistantLoading,
    UiButton,
    UiEnter,
    View,
  ],
  template: `
    <safe-area-provider class="fill">
      <safe-area-view class="fill" [edges]="['top', 'bottom']">
        <view class="body">
          <ui-enter>
            <view class="brand-row" accessibilityRole="header" accessibilityLabel="POSTULA">
              <ng-icon [svg]="mark" [size]="40" color="#F6F1E8" />
              <text class="brand">POSTULA</text>
            </view>
            <text class="title">{{ slides[step()].title }}</text>
            <text class="copy">{{ slides[step()].body }}</text>
          </ui-enter>

          <view class="dots" accessibilityRole="text" [accessibilityLabel]="'Paso ' + (step() + 1) + ' de 3'">
            @for (s of slides; track s.title; let i = $index) {
              <view class="dot" [class.dot-on]="i === step()" />
            }
          </view>

          @if (step() < slides.length - 1) {
            <ui-button label="Siguiente" variant="primary" (pressed)="step.set(step() + 1)" />
            <ui-button label="Omitir" variant="secondary" (pressed)="finish(false)" />
          } @else {
            <ui-button
              label="Empezar con datos demo"
              variant="primary"
              accessibilityLabel="Empezar e incluir datos de demostración eliminables"
              (pressed)="finish(true)"
            />
            <ui-button label="Empezar vacío" variant="secondary" (pressed)="finish(false)" />
          }

          @if (busy()) {
            <ui-assistant-loading
              title="Preparando POSTULA"
              message="Un momento, armando tu espacio…"
            />
          }
          @if (error()) {
            <text class="error">{{ error() }}</text>
          }
        </view>
      </safe-area-view>
    </safe-area-provider>
  `,
  styles: `
    :host,
    .fill {
      flex: 1;
      background-color: var(--postula-bg, #17191d);
    }
    .body {
      flex: 1;
      gap: 16px;
      padding: 32px 20px;
      justify-content: center;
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
    .title {
      color: var(--postula-text, #f6f1e8);
      font-size: 28px;
      font-weight: 700;
      line-height: 34px;
    }
    .copy {
      color: var(--postula-text-secondary, #b8b5ae);
      font-size: 16px;
      line-height: 23px;
      margin-bottom: 8px;
    }
    .dots {
      flex-direction: row;
      gap: 8px;
      margin-bottom: 8px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 4px;
      background-color: var(--postula-border, #45474b);
    }
    .dot-on {
      background-color: var(--postula-accent, #f2a04a);
      width: 18px;
    }
    .error {
      color: var(--postula-alert, #e47777);
      font-size: 14px;
    }
  `,
  host: { style: 'flex: 1' },
})
export class OnboardingPage {
  private readonly onboarding = inject(OnboardingService);
  private readonly router = inject(Router);

  protected readonly mark = postulaMarkSvg;
  protected readonly step = signal(0);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly slides = [
    {
      title: 'Tu búsqueda, en un solo lugar',
      body: 'POSTULA organiza postulaciones, entrevistas y el progreso sin dispersarte entre mails y notas.',
    },
    {
      title: 'Qué vas a poder hacer',
      body: 'Cargar empresas y puestos, seguir estados, agendar entrevistas y mirar estadísticas reales de tu búsqueda.',
    },
    {
      title: 'Empezá cuando quieras',
      body: 'Podés arrancar vacío o cargar datos de demostración claramente marcados (y eliminables después).',
    },
  ] as const;

  protected async finish(seedDemo: boolean): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.onboarding.complete({ seedDemo });
      await this.router.navigateByUrl('/');
    } catch (e) {
      this.error.set(
        isSqliteMissingFromBuild(e)
          ? SQLITE_MISSING_SHORT_ES
          : e instanceof Error
            ? e.message
            : 'No se pudo completar el onboarding.',
      );
    } finally {
      this.busy.set(false);
    }
  }
}
