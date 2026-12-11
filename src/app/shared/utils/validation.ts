import type { ApplicationStatus, WorkMode } from '../models/application-status.ts';
import type { JobApplicationInput } from '../models/job-application.ts';
import type { InterviewInput, InterviewModality, InterviewType } from '../models/interview.ts';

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

export function validateJobApplication(
  input: Partial<JobApplicationInput>,
): FieldErrors {
  const errors: Record<string, string> = {};
  if (!input.company?.trim()) {
    errors['company'] = 'Indicá la empresa.';
  }
  if (!input.position?.trim()) {
    errors['position'] = 'Indicá el puesto.';
  }
  if (!input.workMode || !workModes.includes(input.workMode)) {
    errors['workMode'] = 'Elegí la modalidad de trabajo.';
  }
  if (!input.status || !statuses.includes(input.status)) {
    errors['status'] = 'Elegí un estado válido.';
  }
  if (input.salary != null && Number.isNaN(Number(input.salary))) {
    errors['salary'] = 'El salario tiene que ser un número.';
  }
  if (input.jobUrl?.trim() && !/^https?:\/\//i.test(input.jobUrl.trim())) {
    errors['jobUrl'] = 'La URL tiene que empezar con http:// o https://.';
  }
  return errors;
}

export function validateInterview(input: Partial<InterviewInput>): FieldErrors {
  const errors: Record<string, string> = {};
  if (!input.applicationId?.trim()) {
    errors['applicationId'] = 'Elegí la postulación vinculada.';
  }
  if (!input.scheduledAt?.trim()) {
    errors['scheduledAt'] = 'Indicá fecha y hora (ISO o AAAA-MM-DDTHH:mm).';
  } else if (Number.isNaN(Date.parse(input.scheduledAt))) {
    errors['scheduledAt'] = 'La fecha/hora no es válida.';
  }
  if (!input.interviewType || !interviewTypes.includes(input.interviewType)) {
    errors['interviewType'] = 'Elegí el tipo de entrevista.';
  }
  if (!input.modality || !modalities.includes(input.modality)) {
    errors['modality'] = 'Elegí la modalidad.';
  }
  if (
    input.meetingUrl?.trim() &&
    !/^https?:\/\//i.test(input.meetingUrl.trim())
  ) {
    errors['meetingUrl'] = 'El link tiene que empezar con http:// o https://.';
  }
  if (
    input.reminderMinutes != null &&
    (Number.isNaN(Number(input.reminderMinutes)) ||
      Number(input.reminderMinutes) < 0)
  ) {
    errors['reminderMinutes'] = 'El recordatorio tiene que ser un número ≥ 0.';
  }
  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
