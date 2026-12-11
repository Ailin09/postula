import { expect, test } from 'vitest';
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

test('rejects interview without schedule', () => {
  const errors = validateInterview({
    applicationId: 'x',
    interviewType: 'rrhh',
    modality: 'remote',
  });
  expect(errors['scheduledAt']).toBeTruthy();
});
