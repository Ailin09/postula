import { Injectable, inject, signal } from '@angular/core';
import { DeepLinks, Dialogs, Sharing } from '@ng-native/device';
import { nativePlatform } from '@ng-native/fabric';
import {
  buildGoogleCalendarAndroidIntentUrl,
  buildGoogleCalendarCreateUrl,
  type GoogleCalendarEventInput,
} from '../../shared/utils/google-calendar.ts';

export type GoogleCalendarOpenResult = 'opened' | 'shared-sheet' | 'failed';

/**
 * Opens Google Calendar create-event (TEMPLATE URL). No OAuth.
 */
@Injectable({ providedIn: 'root' })
export class GoogleCalendarService {
  private readonly links = inject(DeepLinks);
  private readonly sharing = inject(Sharing);
  private readonly dialogs = inject(Dialogs);

  readonly lastResult = signal<string | null>(null);

  async openCreateEvent(
    input: GoogleCalendarEventInput,
  ): Promise<GoogleCalendarOpenResult> {
    if (Number.isNaN(input.start.getTime())) {
      this.lastResult.set('La fecha de la entrevista no es válida.');
      return 'failed';
    }

    const httpsUrl = buildGoogleCalendarCreateUrl(input);

    if (nativePlatform() === 'android') {
      const intentUrl = buildGoogleCalendarAndroidIntentUrl(input);
      if (await this.tryOpenUrl(intentUrl)) {
        this.lastResult.set('Abriendo Google Calendar…');
        return 'opened';
      }
    }

    if (await this.tryOpenUrl(httpsUrl)) {
      this.lastResult.set('Abriendo Google Calendar…');
      return 'opened';
    }

    try {
      this.links.open(httpsUrl);
      this.lastResult.set('Abriendo Google Calendar…');
      return 'opened';
    } catch {
      // continue
    }

    if (this.sharing.available()) {
      const ok = await this.sharing.share({
        title: input.title || 'POSTULA',
        message: httpsUrl,
        url: httpsUrl,
      });
      if (ok) {
        this.lastResult.set('Enlace de Calendar compartido desde el sistema.');
        return 'shared-sheet';
      }
    }

    await this.dialogs.tell(
      'No se pudo abrir Google Calendar',
      'Abrí el enlace en el navegador o instalá la app de Google Calendar.',
    );
    this.lastResult.set('Google Calendar no disponible en este dispositivo.');
    return 'failed';
  }

  private async tryOpenUrl(url: string): Promise<boolean> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { Linking } = require('react-native') as {
        Linking: {
          canOpenURL: (u: string) => Promise<boolean>;
          openURL: (u: string) => Promise<void>;
        };
      };
      const can = await Linking.canOpenURL(url);
      if (!can) {
        return false;
      }
      await Linking.openURL(url);
      return true;
    } catch {
      return false;
    }
  }
}
