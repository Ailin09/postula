import type { UiChoice } from '../components/ui-choice-row.ts';

/** Reminder presets for interview forms — short labels that fit 3-up on ~360dp. */
export const reminderPresetChoices: readonly UiChoice[] = [
  { value: '', label: 'Sin aviso' },
  { value: '15', label: '15 m' },
  { value: '30', label: '30 m' },
  { value: '60', label: '1 h' },
  { value: '120', label: '2 h' },
  { value: '1440', label: '1 día' },
] as const;

const presetMinutes = [15, 30, 60, 120, 1440] as const;

/** Map stored minutes onto the closest preset chip value ('' = none). */
export function snapReminderPreset(minutes: number | null | undefined): string {
  if (minutes == null || Number.isNaN(minutes)) {
    return '';
  }
  if ((presetMinutes as readonly number[]).includes(minutes)) {
    return String(minutes);
  }
  let best: number = presetMinutes[0];
  let bestDist = Math.abs(minutes - best);
  for (const p of presetMinutes) {
    const d = Math.abs(minutes - p);
    if (d < bestDist) {
      best = p;
      bestDist = d;
    }
  }
  return String(best);
}

export function formatReminderLabel(minutes: number | null | undefined): string {
  if (minutes == null) {
    return 'Sin aviso';
  }
  const match = reminderPresetChoices.find((c) => c.value === String(minutes));
  if (match && match.value !== '') {
    return `Aviso: ${match.label}`;
  }
  if (minutes >= 1440 && minutes % 1440 === 0) {
    const days = minutes / 1440;
    return `Aviso: ${days} día${days === 1 ? '' : 's'}`;
  }
  if (minutes >= 60 && minutes % 60 === 0) {
    return `Aviso: ${minutes / 60} h`;
  }
  return `Aviso: ${minutes} m`;
}
