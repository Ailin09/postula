/**
 * Shared regex for POSTULA forms (user-facing validation).
 * Keep messages in Spanish in `validation.ts`.
 */

/** Empresa / puesto: letras (incluye acentos), números y puntuación habitual. */
export const RE_PERSON_NAME_LIKE =
  /^[\p{L}\p{N}][\p{L}\p{N}\s.&'\-\/+,]{0,79}$/u;

/** Ubicación opcional. */
export const RE_LOCATION = /^[\p{L}\p{N}][\p{L}\p{N}\s.,\-\/()]{0,79}$/u;

/** Salario: enteros o con coma/punto decimal (hasta 2 decimales). */
export const RE_SALARY = /^\d{1,12}([.,]\d{1,2})?$/;

/** Moneda ISO de 3 letras (ARS, USD…). */
export const RE_CURRENCY = /^[A-Za-z]{3}$/;

/**
 * URL http(s) razonable (sin espacios).
 * Acepta dominio + path/query opcionales.
 */
export const RE_HTTP_URL =
  /^https?:\/\/[A-Za-z0-9]([A-Za-z0-9\-]*[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9\-]*[A-Za-z0-9])?)+(\/[^\s]*)?$/i;

/** Fecha amigable DD/MM/AAAA (también - o .). */
export const RE_FRIENDLY_DATE = /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/;

/** Fecha+hora amigable DD/MM/AAAA HH:mm. */
export const RE_FRIENDLY_DATETIME =
  /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})\s+(\d{1,2}):(\d{2})$/;

/** Notas: sin controles raros, largo acotado. */
export const RE_NOTES = /^[^\x00-\x08\x0B\x0C\x0E-\x1F]{0,2000}$/;

export function normalizeSalary(raw: string): number {
  const normalized = raw.trim().replace(',', '.');
  return Number(normalized);
}
