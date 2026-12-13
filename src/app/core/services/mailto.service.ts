import { Injectable, inject, signal } from '@angular/core';
import { DeepLinks, Dialogs, Sharing } from '@ng-native/device';
import {
  buildGmailComposeUrl,
  buildMailtoUrl,
  type MailDraft,
} from '../../shared/utils/mailto.ts';

export type MailtoOpenResult = 'opened' | 'shared-sheet' | 'failed';

/**
 * Opens a mail compose draft via mailto: (default client, often Gmail) with
 * Gmail web compose as secondary URL. No OAuth.
 */
@Injectable({ providedIn: 'root' })
export class MailtoService {
  private readonly links = inject(DeepLinks);
  private readonly sharing = inject(Sharing);
  private readonly dialogs = inject(Dialogs);

  readonly lastResult = signal<string | null>(null);

  async openDraft(draft: MailDraft): Promise<MailtoOpenResult> {
    if (!draft.subject.trim() && !draft.body.trim()) {
      this.lastResult.set('No hay nada para enviar.');
      return 'failed';
    }

    const mailtoUrl = buildMailtoUrl(draft);
    const gmailUrl = buildGmailComposeUrl(draft);

    if (await this.tryOpenUrl(mailtoUrl)) {
      this.lastResult.set('Abriendo el correo…');
      return 'opened';
    }

    if (await this.tryOpenUrl(gmailUrl)) {
      this.lastResult.set('Abriendo Gmail…');
      return 'opened';
    }

    try {
      this.links.open(mailtoUrl);
      this.lastResult.set('Abriendo el correo…');
      return 'opened';
    } catch {
      // continue
    }

    try {
      this.links.open(gmailUrl);
      this.lastResult.set('Abriendo Gmail…');
      return 'opened';
    } catch {
      // continue
    }

    if (this.sharing.available()) {
      const ok = await this.sharing.share({
        title: draft.subject,
        message: `${draft.subject}\n\n${draft.body}`,
      });
      if (ok) {
        this.lastResult.set('Borrador compartido desde la hoja del sistema.');
        return 'shared-sheet';
      }
    }

    await this.dialogs.tell(
      'No se pudo abrir el correo',
      'Instalá una app de correo (por ejemplo Gmail) o compartí el texto desde la hoja del sistema.',
    );
    this.lastResult.set('Correo no disponible en este dispositivo.');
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
