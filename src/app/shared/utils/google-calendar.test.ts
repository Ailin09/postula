import { expect, test } from 'vitest';
import {
  buildGoogleCalendarCreateUrl,
  toGoogleCalendarStamp,
} from './google-calendar.ts';

test('toGoogleCalendarStamp formats local wall time', () => {
  const d = new Date(2026, 2, 20, 15, 30, 0); // 20 Mar 2026 15:30 local
  expect(toGoogleCalendarStamp(d)).toBe('20260320T153000');
});

test('buildGoogleCalendarCreateUrl encodes title, dates and details', () => {
  const start = new Date(2026, 2, 20, 15, 0, 0);
  const url = buildGoogleCalendarCreateUrl({
    title: 'Entrevista Acme',
    start,
    details: 'Técnica · Remota',
    location: 'Meet',
  });
  expect(url.startsWith('https://calendar.google.com/calendar/render?')).toBe(
    true,
  );
  expect(url).toContain('action=TEMPLATE');
  expect(url).toContain('text=Entrevista+Acme');
  expect(url).toContain('20260320T150000%2F20260320T160000');
  expect(url).toContain('details=T%C3%A9cnica');
  expect(url).toContain('location=Meet');
});
