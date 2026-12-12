import { expect, test } from 'vitest';
import {
  defaultFriendlyInterviewSlot,
  isFriendlyDate,
  isFriendlyDateTime,
  parseFriendlyDate,
  parseFriendlyDateTime,
} from './datetime.ts';

test('accepts slash, dash and dot date separators', () => {
  expect(isFriendlyDate('1/2/2026')).toBe(true);
  expect(isFriendlyDate('01-02-2026')).toBe(true);
  expect(isFriendlyDate('01.02.2026')).toBe(true);
});

test('datetime requires hour and minute', () => {
  expect(isFriendlyDateTime('20/03/2026')).toBe(false);
  expect(isFriendlyDateTime('20/03/2026 9:05')).toBe(true);
});

test('default interview slot is tomorrow morning friendly', () => {
  const slot = defaultFriendlyInterviewSlot(new Date('2026-03-10T12:00:00'));
  expect(slot).toMatch(/^\d{2}\/\d{2}\/\d{4} 10:00$/);
});

test('parse returns ISO strings', () => {
  expect(parseFriendlyDate('15/03/2026')).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(parseFriendlyDateTime('15/03/2026 18:45')).toMatch(/^\d{4}-\d{2}-\d{2}T/);
});
