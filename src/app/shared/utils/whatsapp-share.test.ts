import { expect, test } from 'vitest';
import {
  buildApplicationWhatsAppMessage,
  buildInterviewWhatsAppMessage,
  whatsappSchemeUrl,
  whatsappWebUrl,
} from './whatsapp-share.ts';

test('application message includes company, role and status in Spanish', () => {
  const text = buildApplicationWhatsAppMessage({
    company: 'Acme',
    position: 'Frontend',
    statusLabel: 'Postulada',
    appliedAtFriendly: '15/03/2026 12:00',
  });
  expect(text).toContain('POSTULA — postulación');
  expect(text).toContain('Empresa: Acme');
  expect(text).toContain('Puesto: Frontend');
  expect(text).toContain('Estado: Postulada');
  expect(text).toContain('Fecha: 15/03/2026 12:00');
});

test('interview message includes schedule and modality', () => {
  const text = buildInterviewWhatsAppMessage({
    company: 'Acme',
    position: 'Frontend',
    interviewTypeLabel: 'Técnica',
    modalityLabel: 'Videollamada',
    scheduledAtFriendly: '20/03/2026 15:00',
  });
  expect(text).toContain('POSTULA — entrevista');
  expect(text).toContain('Cuándo: 20/03/2026 15:00');
  expect(text).toContain('Modalidad: Videollamada');
});

test('URLs encode the message body', () => {
  const msg = 'Hola\nMundo';
  expect(whatsappWebUrl(msg)).toBe(
    `https://wa.me/?text=${encodeURIComponent(msg)}`,
  );
  expect(whatsappSchemeUrl(msg)).toBe(
    `whatsapp://send?text=${encodeURIComponent(msg)}`,
  );
});
