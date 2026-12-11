import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase, render, screen, userEvent } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { App } from './app.ts';
import { appProviders } from './app.providers.ts';
import { closePostulaDb } from './core/database/postula-db.ts';

let restore: () => void;

beforeEach(() => {
  restore = openDatabasesWith(() => memoryDatabase());
});

afterEach(async () => {
  await closePostulaDb();
  restore();
});

test('shows onboarding when not completed', async () => {
  await render(App, { providers: appProviders });
  expect(screen.getByText('POSTULA')).toBeTruthy();
  expect(screen.getByText('Tu búsqueda, en un solo lugar')).toBeTruthy();
});

test('can skip onboarding into empty dashboard', async () => {
  await render(App, { providers: appProviders });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Omitir' }));

  // Guard + navigation settle after skip.
  await new Promise((r) => setTimeout(r, 50));
  expect(screen.getByRole('button', { name: 'Crear nueva postulación' })).toBeTruthy();
});
