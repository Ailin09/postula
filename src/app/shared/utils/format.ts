/** Short date/time for lists (es-AR friendly). */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) {
    return '—';
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return d.toLocaleString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function greetingForNow(now = new Date()): string {
  const h = now.getHours();
  if (h < 12) {
    return 'Buenos días';
  }
  if (h < 19) {
    return 'Buenas tardes';
  }
  return 'Buenas noches';
}

export const workModeLabels = {
  remote: 'Remoto',
  hybrid: 'Híbrido',
  onsite: 'Presencial',
} as const;
