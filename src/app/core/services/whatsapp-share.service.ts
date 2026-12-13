import { Injectable, inject, signal } from '@angular/core';
import { DeepLinks, Dialogs, Sharing } from '@ng-native/device';
import {
  whatsappSchemeUrl,
  whatsappWebUrl,
} from '../../shared/utils/whatsapp-share.ts';

export type WhatsAppShareResult = 'opened' | 'shared-sheet' | 'failed';

/**
 * Opens WhatsApp with a prefilled message.
 * Tries whatsapp:// then https://wa.me; falls back to the system share sheet.
 */
@Injectable({ providedIn: 'root' })
export class WhatsAppShareService {
  private readonly links = inject(DeepLinks);
  private readonly sharing = inject(Sharing);
  private readonly dialogs = inject(Dialogs);

  /** Last outcome for optional UI feedback. */
  readonly lastResult = signal<string | null>(null);

  async share(message: string): Promise<WhatsAppShareResult> {
    const text = message.trim();
    if (!text) {
      this.lastResult.set('No hay nada para compartir.');
      return 'failed';
    }

    const schemeUrl = whatsappSchemeUrl(text);
    const webUrl = whatsappWebUrl(text);

    if (await this.tryOpenUrl(schemeUrl)) {
      this.lastResult.set('Abriendo WhatsApp…');
      return 'opened';
    }

    // https://wa.me opens WhatsApp if installed, or the store/browser otherwise.
    try {
      this.links.open(webUrl);
      this.lastResult.set('Abriendo WhatsApp…');
      return 'opened';
    } catch {
      // continue to share sheet
    }

    if (this.sharing.available()) {
      const ok = await this.sharing.share({
        title: 'POSTULA',
        message: text,
      });
      if (ok) {
        this.lastResult.set('Compartido desde la hoja del sistema.');
        return 'shared-sheet';
      }
    }

    await this.dialogs.tell(
      'No se pudo abrir WhatsApp',
      'Instalá WhatsApp o usá la hoja de compartir del sistema. Podés copiar el texto a mano si hace falta.',
    );
    this.lastResult.set('WhatsApp no disponible en este dispositivo.');
    return 'failed';
  }

  private async tryOpenUrl(url: string): Promise<boolean> {
    try {
      // Lazy require: RN Linking is unavailable under Node/Vitest import graphs.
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
