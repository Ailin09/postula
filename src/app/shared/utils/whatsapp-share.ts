/**
 * Build Spanish WhatsApp share text and deep-link URLs.
 * Pure helpers — no Linking / native imports (safe for Vitest).
 */

export interface ApplicationShareInput {
  readonly company: string;
  readonly position: string;
  readonly statusLabel: string;
  readonly appliedAtFriendly?: string;
}

export interface InterviewShareInput {
  readonly company: string;
  readonly position: string;
  readonly interviewTypeLabel: string;
  readonly modalityLabel: string;
  readonly scheduledAtFriendly: string;
}

export function buildApplicationWhatsAppMessage(
  input: ApplicationShareInput,
): string {
  const lines = [
    'POSTULA — postulación',
    `Empresa: ${input.company.trim() || '—'}`,
    `Puesto: ${input.position.trim() || '—'}`,
    `Estado: ${input.statusLabel.trim() || '—'}`,
  ];
  if (input.appliedAtFriendly?.trim()) {
    lines.push(`Fecha: ${input.appliedAtFriendly.trim()}`);
  }
  return lines.join('\n');
}

export function buildInterviewWhatsAppMessage(
  input: InterviewShareInput,
): string {
  return [
    'POSTULA — entrevista',
    `Empresa: ${input.company.trim() || '—'}`,
    `Puesto: ${input.position.trim() || '—'}`,
    `Tipo: ${input.interviewTypeLabel.trim() || '—'}`,
    `Modalidad: ${input.modalityLabel.trim() || '—'}`,
    `Cuándo: ${input.scheduledAtFriendly.trim() || '—'}`,
  ].join('\n');
}

/** Prefer native scheme; https://wa.me works if WhatsApp isn’t registered for canOpenURL. */
export function whatsappSchemeUrl(message: string): string {
  return `whatsapp://send?text=${encodeURIComponent(message)}`;
}

export function whatsappWebUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
