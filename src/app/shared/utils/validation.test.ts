import { expect, test } from 'vitest';
import {
  parseFriendlyDate,
  parseFriendlyDateTime,
  toFriendlyDate,
  toFriendlyDateTime,
} from './datetime.ts';
import { validateInterview, validateJobApplication } from './validation.ts';

test('rejects empty job application fields', () => {
  const errors = validateJobApplication({});
  expect(errors['company']).toBeTruthy();
  expect(errors['position']).toBeTruthy();
  expect(errors['workMode']).toBeTruthy();
  expect(errors['status']).toBeTruthy();
});

test('accepts a valid job application', () => {
  const errors = validateJobApplication({
    company: 'Acme',
    position: 'Dev',
    workMode: 'remote',
    status: 'applied',
  });
  expect(errors).toEqual({});
});

test('rejects bad job URL and currency with regex', () => {
  const errors = validateJobApplication({
    company: 'Acme',
    position: 'Dev',
    workMode: 'remote',
    status: 'applied',
    jobUrl: 'ftp://nope',
    currencyRaw: 'PESO',
    salaryRaw: 'abc',
    appliedAtFriendly: '32/13/2026',
  });
  expect(errors['jobUrl']).toBeTruthy();
  expect(errors['currency']).toBeTruthy();
  expect(errors['salary']).toBeTruthy();
  expect(errors['appliedAt']).toBeTruthy();
});

test('accepts friendly applied date', () => {
  const errors = validateJobApplication({
    company: 'Acme',
    position: 'Dev',
    workMode: 'remote',
    status: 'applied',
    appliedAtFriendly: '15/03/2026',
    currencyRaw: 'ARS',
    salaryRaw: '1500000,50',
    jobUrl: 'https://jobs.example.com/role',
  });
  expect(errors).toEqual({});
});

test('rejects interview without schedule', () => {
  const errors = validateInterview({
    applicationId: 'x',
    interviewType: 'rrhh',
    modality: 'remote',
  });
  expect(errors['scheduledAt']).toBeTruthy();
});

test('accepts friendly interview datetime', () => {
  const errors = validateInterview({
    applicationId: 'x',
    interviewType: 'rrhh',
    modality: 'remote',
    scheduledAtFriendly: '20/03/2026 15:00',
    meetingUrl: 'https://meet.example.com/abc',
  });
  expect(errors).toEqual({});
});

test('rejects ISO-looking datetime in friendly field', () => {
  const errors = validateInterview({
    applicationId: 'x',
    interviewType: 'rrhh',
    modality: 'remote',
    scheduledAtFriendly: '2026-03-20T15:00:00.000Z',
  });
  expect(errors['scheduledAt']).toMatch(/DD\/MM\/AAAA/);
});

test('parses and formats friendly dates round-trip', () => {
  const iso = parseFriendlyDate('15/03/2026');
  expect(iso).toBeTruthy();
  expect(toFriendlyDate(iso!)).toBe('15/03/2026');

  const isoDt = parseFriendlyDateTime('20/03/2026 15:30');
  expect(isoDt).toBeTruthy();
  expect(toFriendlyDateTime(isoDt!)).toBe('20/03/2026 15:30');
});

test('rejects impossible calendar dates', () => {
  expect(parseFriendlyDate('31/02/2026')).toBeNull();
  expect(parseFriendlyDateTime('20/03/2026 25:00')).toBeNull();
});
