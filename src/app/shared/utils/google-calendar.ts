/**
 * Google Calendar “create event” URL helpers (no OAuth).
 * Spec: https://calendar.google.com/calendar/render?action=TEMPLATE&…
 */

export interface GoogleCalendarEventInput {
  readonly title: string;
  readonly start: Date;
  /** Defaults to start + 1 hour. */
  readonly end?: Date;
  readonly details?: string;
  readonly location?: string;
}

/** Format a local Date as YYYYMMDDTHHmmss (no Z — Google treats as floating local). */
export function toGoogleCalendarStamp(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${y}${m}${day}T${h}${min}${s}`;
}

export function buildGoogleCalendarCreateUrl(
  input: GoogleCalendarEventInput,
): string {
  const start = input.start;
  const end =
    input.end ?? new Date(start.getTime() + 60 * 60 * 1000);
  const params = new URLSearchParams();
  params.set('action', 'TEMPLATE');
  params.set('text', input.title.trim() || 'POSTULA');
  params.set(
    'dates',
    `${toGoogleCalendarStamp(start)}/${toGoogleCalendarStamp(end)}`,
  );
  if (input.details?.trim()) {
    params.set('details', input.details.trim());
  }
  if (input.location?.trim()) {
    params.set('location', input.location.trim());
  }
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Optional Android Calendar app intent URL (opens Google Calendar package when present). */
export function buildGoogleCalendarAndroidIntentUrl(
  input: GoogleCalendarEventInput,
): string {
  const https = buildGoogleCalendarCreateUrl(input);
  // intent://…#Intent;scheme=https;package=com.google.android.calendar;end
  const withoutScheme = https.replace(/^https:\/\//, '');
  return `intent://${withoutScheme}#Intent;scheme=https;package=com.google.android.calendar;end`;
}
