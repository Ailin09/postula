import { render, screen, userEvent } from '@ng-native/testing';
import { expect, test } from 'vitest';
import { App } from './app.ts';
import { appProviders } from './app.providers.ts';

test('shows Inicio design-system demo on the default tab', async () => {
  await render(App, { providers: appProviders });

  expect(screen.getByText('POSTULA')).toBeTruthy();
  expect(screen.getByText('Inicio')).toBeTruthy();
  expect(screen.getByText('Todavía no hay postulaciones')).toBeTruthy();
  expect(
    screen.getByRole('button', { name: 'Crear nueva postulación' }),
  ).toBeTruthy();
});

test('primary CTA reveals success feedback on Inicio', async () => {
  await render(App, { providers: appProviders });

  await userEvent
    .setup()
    .press(screen.getByRole('button', { name: 'Crear nueva postulación' }));

  expect(screen.getByText('Listo')).toBeTruthy();
});
