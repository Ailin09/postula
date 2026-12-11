import { database } from '@ng-native/expo/database';

/** Query surface used by repositories (expo-sqlite + memoryDatabase stand-in). */
export interface PostulaSql {
  execAsync(source: string): Promise<void>;
  runAsync(
    source: string,
    ...params: unknown[]
  ): Promise<{ lastInsertRowId: number; changes: number }>;
  getFirstAsync<T>(source: string, ...params: unknown[]): Promise<T | null>;
  getAllAsync<T>(source: string, ...params: unknown[]): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
  closeAsync(): Promise<void>;
}

const migration1 = `
CREATE TABLE job_application (
  id TEXT PRIMARY KEY NOT NULL,
  company TEXT NOT NULL,
  position TEXT NOT NULL,
  location TEXT,
  work_mode TEXT NOT NULL,
  salary REAL,
  currency TEXT,
  job_url TEXT,
  status TEXT NOT NULL,
  applied_at TEXT,
  notes TEXT,
  archived INTEGER NOT NULL DEFAULT 0,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_job_application_status ON job_application(status);
CREATE INDEX idx_job_application_archived ON job_application(archived);
CREATE INDEX idx_job_application_company ON job_application(company);
CREATE INDEX idx_job_application_updated ON job_application(updated_at);

CREATE TABLE application_status_history (
  id TEXT PRIMARY KEY NOT NULL,
  application_id TEXT NOT NULL,
  status TEXT NOT NULL,
  changed_at TEXT NOT NULL,
  note TEXT,
  FOREIGN KEY (application_id) REFERENCES job_application(id) ON DELETE CASCADE
);
CREATE INDEX idx_status_history_app ON application_status_history(application_id);

CREATE TABLE interview (
  id TEXT PRIMARY KEY NOT NULL,
  application_id TEXT NOT NULL,
  scheduled_at TEXT NOT NULL,
  interview_type TEXT NOT NULL,
  modality TEXT NOT NULL,
  meeting_url TEXT,
  notes TEXT,
  reminder_minutes INTEGER,
  created_at TEXT NOT NULL,
  FOREIGN KEY (application_id) REFERENCES job_application(id) ON DELETE CASCADE
);
CREATE INDEX idx_interview_scheduled ON interview(scheduled_at);
CREATE INDEX idx_interview_app ON interview(application_id);

CREATE TABLE app_setting (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);
`;

export const postulaDb = database(
  'postula.db',
  [
    {
      to: 1,
      up: (db) => db.execAsync(migration1),
    },
  ],
  {
    onOpen: (db) =>
      db.execAsync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;'),
  },
);

export async function getPostulaDb(): Promise<PostulaSql> {
  return (await postulaDb.ready()) as unknown as PostulaSql;
}

export async function closePostulaDb(): Promise<void> {
  await postulaDb.close();
}
