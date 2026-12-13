import { MissingModuleError } from '@ng-native/expo';

/**
 * True when `@ng-native/expo/database` could not load `expo-sqlite`'s native half.
 * Official AN behaviour: `database().ready()` rejects with `MissingModuleError` rather than
 * inventing empty query results (see https://ng-native.com/packages/expo/database).
 */
export function isSqliteMissingFromBuild(error: unknown): boolean {
  if (error instanceof MissingModuleError) {
    return error.module === 'expo-sqlite';
  }
  if (error instanceof Error) {
    return /expo-sqlite is not in this build/i.test(error.message);
  }
  return false;
}

/** Short Spanish copy for on-screen panels (stores / onboarding). */
export const SQLITE_MISSING_SHORT_ES =
  'SQLite no está en este cliente. Actualizá Expo Go (SDK 58) o abrí la app con un build nativo: npx expo run:android / APK preview (EAS).';

/**
 * Full Spanish explanation for the blocking start screen.
 * Expo SDK 58 documents expo-sqlite as included in Expo Go; a MissingModuleError usually means
 * an outdated Expo Go binary, or a custom client built without the module.
 */
export const SQLITE_MISSING_DETAIL_ES = [
  'POSTULA necesita expo-sqlite para guardar postulaciones y agenda en el dispositivo.',
  '',
  'Expo Go con SDK 58 debería incluir SQLite. Si ves este aviso, el cliente nativo no trae el módulo (Expo Go viejo, o un development build sin expo-sqlite).',
  '',
  'Qué hacer en Windows:',
  '1) Actualizá Expo Go desde Play Store e intentá de nuevo, o',
  '2) Build nativo / emulador (recomendado):',
  '   git fetch',
  '   git checkout cursor/mailto-gmail-9694',
  '   npm install',
  '   npx expo run:android',
  '3) APK para el celular: npm run build:preview (EAS).',
].join('\n');
