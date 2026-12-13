import { expect, test } from 'vitest';
import {
  buildApplicationMailDraft,
  buildGmailComposeUrl,
  buildInterviewMailDraft,
  buildMailtoUrl,
} from './mailto.ts';

test('application draft has Spanish subject and body fields', () => {
  const draft = buildApplicationMailDraft({
    company: 'Acme',
    position: 'Frontend',
    statusLabel: 'Postulada',
    appliedAtFriendly: '15/03/2026 12:00',
  });
  expect(draft.subject).toContain('Acme');
  expect(draft.subject).toContain('Frontend');
  expect(draft.body).toContain('Empresa: Acme');
  expect(draft.body).toContain('Estado: Postulada');
  expect(draft.body).toContain('Enviado desde POSTULA');
});

test('interview draft includes schedule', () => {
  const draft = buildInterviewMailDraft({
    company: 'Acme',
    position: 'Frontend',
    interviewTypeLabel: 'Técnica',
    modalityLabel: 'Remota',
    scheduledAtFriendly: '20/03/2026 15:00',
  });
  expect(draft.subject).toContain('Entrevista');
  expect(draft.body).toContain('Cuándo: 20/03/2026 15:00');
});

test('mailto and gmail URLs encode subject and body', () => {
  const draft = {
    subject: 'Hola mundo',
    body: 'Línea 1\nLínea 2',
  };
  const mailto = buildMailtoUrl(draft);
  expect(mailto.startsWith('mailto:?')).toBe(true);
  expect(mailto).toContain('subject=Hola+mundo');
  const gmail = buildGmailComposeUrl(draft);
  expect(gmail.startsWith('https://mail.google.com/mail/?')).toBe(true);
  expect(gmail).toContain('view=cm');
  expect(gmail).toContain('su=Hola+mundo');
});
