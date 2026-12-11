/** Job application pipeline statuses for the MVP data model. */
export type ApplicationStatus =
  | 'saved'
  | 'applied'
  | 'interview'
  | 'technical'
  | 'offer'
  | 'rejected';

export type WorkMode = 'remote' | 'hybrid' | 'onsite';
