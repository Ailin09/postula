/**
 * Build Spanish mailto / Gmail compose URLs (no OAuth).
 */

export interface MailDraft {
  readonly subject: string;
  readonly body: string;
  readonly to?: string;
}

export interface ApplicationMailInput {
  readonly company: string;
  readonly position: string;
  readonly statusLabel: string;
  readonly appliedAtFriendly?: string;
}

export interface InterviewMailInput {
  readonly company: string;
  readonly position: string;
  readonly interviewTypeLabel: string;
  readonly modalityLabel: string;
  readonly scheduledAtFriendly: string;
}

export function buildApplicationMailDraft(
  input: ApplicationMailInput,
): MailDraft {
  const company = input.company.trim() || '—';
  const position = input.position.trim() || '—';
  const subject = `POSTULA — Seguimiento: ${company} · ${position}`;
  const lines = [
    'Hola,',
    '',
    'Te comparto el estado de mi postulación:',
    '',
    `Empresa: ${company}`,
    `Puesto: ${position}`,
    `Estado: ${input.statusLabel.trim() || '—'}`,
  ];
  if (input.appliedAtFriendly?.trim()) {
    lines.push(`Fecha: ${input.appliedAtFriendly.trim()}`);
  }
  lines.push('', '—', 'Enviado desde POSTULA');
  return { subject, body: lines.join('\n') };
}

export function buildInterviewMailDraft(input: InterviewMailInput): MailDraft {
  const company = input.company.trim() || '—';
  const position = input.position.trim() || '—';
  const subject = `POSTULA — Entrevista: ${company} · ${position}`;
  const body = [
    'Hola,',
    '',
    'Te comparto los datos de mi entrevista:',
    '',
    `Empresa: ${company}`,
    `Puesto: ${position}`,
    `Tipo: ${input.interviewTypeLabel.trim() || '—'}`,
    `Modalidad: ${input.modalityLabel.trim() || '—'}`,
    `Cuándo: ${input.scheduledAtFriendly.trim() || '—'}`,
    '',
    '—',
    'Enviado desde POSTULA',
  ].join('\n');
  return { subject, body };
}

/** Standard mailto: — opens the user’s default mail app (often Gmail on Android). */
export function buildMailtoUrl(draft: MailDraft): string {
  const params = new URLSearchParams();
  params.set('subject', draft.subject);
  params.set('body', draft.body);
  const qs = params.toString();
  const to = draft.to?.trim() ?? '';
  return `mailto:${to}?${qs}`;
}

/**
 * Gmail web/app compose URL (works in browser; on Android may hand off to Gmail).
 * https://mail.google.com/mail/?view=cm&fs=1&su=…&body=…
 */
export function buildGmailComposeUrl(draft: MailDraft): string {
  const params = new URLSearchParams();
  params.set('view', 'cm');
  params.set('fs', '1');
  params.set('su', draft.subject);
  params.set('body', draft.body);
  if (draft.to?.trim()) {
    params.set('to', draft.to.trim());
  }
  return `https://mail.google.com/mail/?${params.toString()}`;
}
