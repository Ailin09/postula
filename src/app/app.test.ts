import { render, screen } from '@ng-native/testing';
import { expect, test } from 'vitest';
import { App } from './app.ts';
import { appProviders } from './app.providers.ts';

test('shows Inicio stub on the default tab', async () => {
  await render(App, { providers: appProviders });

  expect(screen.getByText('POSTULA')).toBeTruthy();
  expect(screen.getByText('Inicio')).toBeTruthy();
});
