export type InterviewType = 'rrhh' | 'tecnica' | 'equipo' | 'final' | 'otra';
export type InterviewModality = 'remote' | 'hybrid' | 'onsite' | 'phone';

export interface Interview {
  readonly id: string;
  readonly applicationId: string;
  readonly scheduledAt: string;
  readonly interviewType: InterviewType;
  readonly modality: InterviewModality;
  readonly meetingUrl: string | null;
  readonly notes: string | null;
  readonly reminderMinutes: number | null;
  readonly createdAt: string;
}

export interface InterviewInput {
  applicationId: string;
  scheduledAt: string;
  interviewType: InterviewType;
  modality: InterviewModality;
  meetingUrl?: string | null;
  notes?: string | null;
  reminderMinutes?: number | null;
}

export const interviewTypeLabels: Record<InterviewType, string> = {
  rrhh: 'RRHH',
  tecnica: 'Técnica',
  equipo: 'Equipo',
  final: 'Final',
  otra: 'Otra',
};

export const interviewModalityLabels: Record<InterviewModality, string> = {
  remote: 'Remota',
  hybrid: 'Híbrida',
  onsite: 'Presencial',
  phone: 'Teléfono',
};
