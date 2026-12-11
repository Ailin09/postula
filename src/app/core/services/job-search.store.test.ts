import { openDatabasesWith } from '@ng-native/expo/database';
import { injectService, memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { closePostulaDb } from '../database/postula-db.ts';
import { AnalyticsService } from './analytics.service.ts';
import { JobSearchStore } from './job-search.store.ts';

let restore: () => void;

beforeEach(() => {
  restore = openDatabasesWith(() => memoryDatabase());
});

afterEach(async () => {
  await closePostulaDb();
  restore();
});

test('creates, updates status, and deletes an application', async () => {
  const store = injectService(JobSearchStore);

  const created = await store.createApplication({
    company: 'Norte',
    position: 'Designer',
    workMode: 'hybrid',
    status: 'saved',
  });
  expect(created?.id).toBeTruthy();

  const updated = await store.changeStatus(created!.id, 'applied');
  expect(updated?.status).toBe('applied');

  const history = await store.getHistory(created!.id);
  expect(history.length).toBeGreaterThanOrEqual(2);

  const ok = await store.deleteApplication(created!.id);
  expect(ok).toBe(true);
  expect(await store.getApplication(created!.id)).toBeNull();
});

test('creates an interview linked to an application', async () => {
  const store = injectService(JobSearchStore);
  const app = await store.createApplication({
    company: 'Río',
    position: 'FE',
    workMode: 'remote',
    status: 'interview',
  });
  const interview = await store.createInterview({
    applicationId: app!.id,
    scheduledAt: new Date(Date.now() + 86400000).toISOString(),
    interviewType: 'tecnica',
    modality: 'remote',
    reminderMinutes: 30,
  });
  expect(interview?.reminderMinutes).toBe(30);
  expect(interview?.applicationId).toBe(app!.id);
});

test('analytics uses real persisted rows only', async () => {
  const store = injectService(JobSearchStore);
  const analytics = injectService(AnalyticsService);

  expect((await analytics.snapshot()).total).toBe(0);

  await store.createApplication({
    company: 'A',
    position: 'P',
    workMode: 'onsite',
    status: 'applied',
  });
  await store.createApplication({
    company: 'B',
    position: 'Q',
    workMode: 'remote',
    status: 'offer',
  });

  const snap = await analytics.snapshot();
  expect(snap.total).toBe(2);
  expect(snap.offers).toBe(1);
  expect(snap.responseRate).not.toBeNull();
});

test('validation blocks empty create', async () => {
  const store = injectService(JobSearchStore);
  const result = await store.createApplication({
    company: '',
    position: '',
    workMode: 'remote',
    status: 'saved',
  });
  expect(result).toBeNull();
  expect(store.error()).toMatch(/empresa/i);
});
