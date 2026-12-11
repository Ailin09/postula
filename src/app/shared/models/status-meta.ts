import {
  lucideBookmark,
  lucideCircleCheck,
  lucideCircleX,
  lucideCode,
  lucideSend,
  lucideUsers,
} from '@ng-icons/lucide';
import { postulaTokens } from '../../core/theme/tokens.ts';
import type { ApplicationStatus } from './application-status.ts';

export interface StatusMeta {
  readonly status: ApplicationStatus;
  /** Spanish label — never rely on colour alone. */
  readonly label: string;
  readonly color: string;
  readonly iconSvg: string;
  /** Screen-reader friendly phrase. */
  readonly accessibilityLabel: string;
}

const meta: Record<ApplicationStatus, Omit<StatusMeta, 'status'>> = {
  saved: {
    label: 'Guardada',
    color: postulaTokens.textSecondary,
    iconSvg: lucideBookmark,
    accessibilityLabel: 'Estado: guardada',
  },
  applied: {
    label: 'Postulada',
    color: postulaTokens.accent,
    iconSvg: lucideSend,
    accessibilityLabel: 'Estado: postulada',
  },
  interview: {
    label: 'Entrevista',
    color: '#7EB6FF',
    iconSvg: lucideUsers,
    accessibilityLabel: 'Estado: entrevista',
  },
  technical: {
    label: 'Técnica',
    color: '#C9A0FF',
    iconSvg: lucideCode,
    accessibilityLabel: 'Estado: técnica',
  },
  offer: {
    label: 'Oferta',
    color: postulaTokens.success,
    iconSvg: lucideCircleCheck,
    accessibilityLabel: 'Estado: oferta',
  },
  rejected: {
    label: 'Rechazada',
    color: postulaTokens.alert,
    iconSvg: lucideCircleX,
    accessibilityLabel: 'Estado: rechazada',
  },
};

export function statusMeta(status: ApplicationStatus): StatusMeta {
  return { status, ...meta[status] };
}

export const allApplicationStatuses: readonly ApplicationStatus[] = [
  'saved',
  'applied',
  'interview',
  'technical',
  'offer',
  'rejected',
];
