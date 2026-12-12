import type { ApplicationStatus, WorkMode } from '../models/application-status.ts';
import type { JobApplicationInput } from '../models/job-application.ts';
import type { InterviewInput, InterviewModality, InterviewType } from '../models/interview.ts';
import {
  isFriendlyDate,
  isFriendlyDateTime,
} from './datetime.ts';
import {
  normalizeSalary,
  RE_CURRENCY,
  RE_FRIENDLY_DATE,
  RE_FRIENDLY_DATETIME,
  RE_HTTP_URL,
  RE_LOCATION,
  RE_NOTES,
  RE_PERSON_NAME_LIKE,
  RE_SALARY,
} from './patterns.ts';

export interface FieldErrors {
  readonly [key: string]: string;
}

const statuses: readonly ApplicationStatus[] = [
  'saved',
  'applied',
  'interview',
  'technical',
  'offer',
  'rejected',
];

const workModes: readonly WorkMode[] = ['remote', 'hybrid', 'onsite'];
const interviewTypes: readonly InterviewType[] = [
  'rrhh',
  'tecnica',
  'equipo',
  'final',
  'otra',
];
const modalities: readonly InterviewModality[] = [
  'remote',
  'hybrid',
  'onsite',
  'phone',
];

/**
 * Validate job application form values.
 * `appliedAt` may be friendly DD/MM/AAAA (preferred) or already ISO when called from store.
 */
export function validateJobApplication(
  input: Partial<JobApplicationInput> & {
    appliedAtFriendly?: string;
    salaryRaw?: string;
    currencyRaw?: string;
  },
): FieldErrors {
  const errors: Record<string, string> = {};

  const company = input.company?.trim() ?? '';
  if (!company) {
    errors['company'] = 'Indicá la empresa.';
  } else if (!RE_PERSON_NAME_LIKE.test(company)) {
    errors['company'] =
      'Usá entre 1 y 80 caracteres (letras, números o puntuación simple).';
  }

  const position = input.position?.trim() ?? '';
  if (!position) {
    errors['position'] = 'Indicá el puesto.';
  } else if (!RE_PERSON_NAME_LIKE.test(position)) {
    errors['position'] =
      'Usá entre 1 y 80 caracteres (letras, números o puntuación simple).';
  }

  const location = input.location?.trim() ?? '';
  if (location && !RE_LOCATION.test(location)) {
    errors['location'] = 'Revisá la ubicación (máx. 80 caracteres).';
  }

  if (!input.workMode || !workModes.includes(input.workMode)) {
    errors['workMode'] = 'Elegí la modalidad de trabajo.';
  }
  if (!input.status || !statuses.includes(input.status)) {
    errors['status'] = 'Elegí un estado válido.';
  }

  const salaryRaw = (input.salaryRaw ?? '').trim();
  if (salaryRaw) {
    if (!RE_SALARY.test(salaryRaw)) {
      errors['salary'] =
        'El salario tiene que ser un número (ej. 1500000 o 1500000,50).';
    } else if (Number.isNaN(normalizeSalary(salaryRaw))) {
      errors['salary'] = 'El salario no es un número válido.';
    }
  } else if (input.salary != null && Number.isNaN(Number(input.salary))) {
    errors['salary'] = 'El salario tiene que ser un número.';
  }

  const currencyRaw = (input.currencyRaw ?? input.currency ?? '')
    .toString()
    .trim();
  if (currencyRaw && !RE_CURRENCY.test(currencyRaw)) {
    errors['currency'] = 'La moneda tiene que ser de 3 letras (ej. ARS, USD).';
  }

  const jobUrl = input.jobUrl?.trim() ?? '';
  if (jobUrl && !RE_HTTP_URL.test(jobUrl)) {
    errors['jobUrl'] =
      'Pegá una URL que empiece con http:// o https:// (sin espacios).';
  }

  const appliedFriendly = input.appliedAtFriendly?.trim() ?? '';
  if (appliedFriendly) {
    if (!RE_FRIENDLY_DATE.test(appliedFriendly)) {
      errors['appliedAt'] = 'Usá el formato DD/MM/AAAA (ej. 15/03/2026).';
    } else if (!isFriendlyDate(appliedFriendly)) {
      errors['appliedAt'] = 'Esa fecha no existe. Revisá día y mes.';
    }
  } else if (input.appliedAt?.trim()) {
    // Already ISO from persistence path — only check parseable.
    if (Number.isNaN(Date.parse(input.appliedAt))) {
      errors['appliedAt'] = 'La fecha de postulación no es válida.';
    }
  }

  const notes = input.notes ?? '';
  if (notes && !RE_NOTES.test(notes)) {
    errors['notes'] = 'Las notas son demasiado largas o tienen caracteres inválidos.';
  }

  return errors;
}

/**
 * Validate interview form.
 * Prefer `scheduledAtFriendly` (DD/MM/AAAA HH:mm); `scheduledAt` may be ISO from store.
 */
export function validateInterview(
  input: Partial<InterviewInput> & { scheduledAtFriendly?: string },
): FieldErrors {
  const errors: Record<string, string> = {};

  if (!input.applicationId?.trim()) {
    errors['applicationId'] = 'Elegí la postulación vinculada.';
  }

  const friendly = input.scheduledAtFriendly?.trim() ?? '';
  if (friendly) {
    if (!RE_FRIENDLY_DATETIME.test(friendly.replace(/\s+/g, ' '))) {
      errors['scheduledAt'] =
        'Usá el formato DD/MM/AAAA HH:mm (ej. 20/03/2026 15:00).';
    } else if (!isFriendlyDateTime(friendly)) {
      errors['scheduledAt'] = 'Esa fecha u hora no es válida.';
    }
  } else if (!input.scheduledAt?.trim()) {
    errors['scheduledAt'] = 'Indicá fecha y hora (ej. 20/03/2026 15:00).';
  } else if (Number.isNaN(Date.parse(input.scheduledAt))) {
    errors['scheduledAt'] = 'La fecha/hora no es válida.';
  }

  if (!input.interviewType || !interviewTypes.includes(input.interviewType)) {
    errors['interviewType'] = 'Elegí el tipo de entrevista.';
  }
  if (!input.modality || !modalities.includes(input.modality)) {
    errors['modality'] = 'Elegí la modalidad.';
  }

  const meetingUrl = input.meetingUrl?.trim() ?? '';
  if (meetingUrl && !RE_HTTP_URL.test(meetingUrl)) {
    errors['meetingUrl'] =
      'El link tiene que ser una URL http:// o https:// válida.';
  }

  if (
    input.reminderMinutes != null &&
    (Number.isNaN(Number(input.reminderMinutes)) ||
      Number(input.reminderMinutes) < 0)
  ) {
    errors['reminderMinutes'] = 'Elegí un recordatorio de la lista.';
  }

  const notes = input.notes ?? '';
  if (notes && !RE_NOTES.test(notes)) {
    errors['notes'] = 'Las notas son demasiado largas o tienen caracteres inválidos.';
  }

  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
