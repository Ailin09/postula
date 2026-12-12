/**
 * Human-friendly date/time for es-AR forms.
 * Display: DD/MM/AAAA or DD/MM/AAAA HH:mm
 * Storage: ISO-8601 (UTC) for SQLite / reminders.
 */

const DATE_RE = /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/;
const DATETIME_RE =
  /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})\s+(\d{1,2}):(\d{2})$/;

export const friendlyDateHint = 'Ej. 15/03/2026';
export const friendlyDateTimeHint = 'Ej. 20/03/2026 15:00';

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function isValidYmd(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const d = new Date(year, month - 1, day);
  return (
    d.getFullYear() === year &&
    d.getMonth() === month - 1 &&
    d.getDate() === day
  );
}

/** Format ISO (or Date) → DD/MM/AAAA for form fields. */
export function toFriendlyDate(iso: string | null | undefined): string {
  if (!iso?.trim()) {
    return '';
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Format ISO → DD/MM/AAAA HH:mm for form fields. */
export function toFriendlyDateTime(iso: string | null | undefined): string {
  if (!iso?.trim()) {
    return '';
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/**
 * Parse DD/MM/AAAA (also accepts -, .) → ISO at local midday
 * (avoids timezone day-shift when only a calendar date matters).
 */
export function parseFriendlyDate(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const m = DATE_RE.exec(trimmed);
  if (!m) {
    return null;
  }
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (!isValidYmd(year, month, day)) {
    return null;
  }
  const d = new Date(year, month - 1, day, 12, 0, 0, 0);
  return d.toISOString();
}

/** Parse DD/MM/AAAA HH:mm → ISO. */
export function parseFriendlyDateTime(raw: string): string | null {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!trimmed) {
    return null;
  }
  const m = DATETIME_RE.exec(trimmed);
  if (!m) {
    return null;
  }
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  if (!isValidYmd(year, month, day) || hour > 23 || minute > 59) {
    return null;
  }
  const d = new Date(year, month - 1, day, hour, minute, 0, 0);
  return d.toISOString();
}

export function isFriendlyDate(raw: string): boolean {
  return parseFriendlyDate(raw) != null;
}

export function isFriendlyDateTime(raw: string): boolean {
  return parseFriendlyDateTime(raw) != null;
}

/** Default “tomorrow 10:00” as friendly datetime for new interviews. */
export function defaultFriendlyInterviewSlot(now = new Date()): string {
  const d = new Date(now.getTime() + 86400000);
  d.setHours(10, 0, 0, 0);
  return toFriendlyDateTime(d.toISOString());
}
