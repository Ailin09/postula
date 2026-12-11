import { render, screen } from '@ng-native/testing';
import { expect, test } from 'vitest';
import { UiStatusChip } from './ui-status-chip.ts';

test('status chip shows Spanish label with accessible name', async () => {
  await render(UiStatusChip, {
    inputs: { status: 'applied' },
  });

  expect(screen.getByText('Postulada')).toBeTruthy();
  expect(screen.getByLabelText('Estado: postulada')).toBeTruthy();
});
