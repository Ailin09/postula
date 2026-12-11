import type { ApplicationStatus, WorkMode } from './application-status.ts';

export interface JobApplication {
  readonly id: string;
  readonly company: string;
  readonly position: string;
  readonly location: string | null;
  readonly workMode: WorkMode;
  readonly salary: number | null;
  readonly currency: string | null;
  readonly jobUrl: string | null;
  readonly status: ApplicationStatus;
  readonly appliedAt: string | null;
  readonly notes: string | null;
  readonly archived: boolean;
  readonly isDemo: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ApplicationStatusHistoryEntry {
  readonly id: string;
  readonly applicationId: string;
  readonly status: ApplicationStatus;
  readonly changedAt: string;
  readonly note: string | null;
}

export interface JobApplicationInput {
  company: string;
  position: string;
  location?: string | null;
  workMode: WorkMode;
  salary?: number | null;
  currency?: string | null;
  jobUrl?: string | null;
  status: ApplicationStatus;
  appliedAt?: string | null;
  notes?: string | null;
  isDemo?: boolean;
}

export interface ApplicationFilters {
  query?: string;
  status?: ApplicationStatus | 'all';
  includeArchived?: boolean;
}
