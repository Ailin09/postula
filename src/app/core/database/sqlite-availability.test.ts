import { MissingModuleError } from '@ng-native/expo';
import { describe, expect, test } from 'vitest';
import {
  isSqliteMissingFromBuild,
  SQLITE_MISSING_SHORT_ES,
} from './sqlite-availability.ts';

describe('isSqliteMissingFromBuild', () => {
  test('detects MissingModuleError for expo-sqlite', () => {
    const err = new MissingModuleError('expo-sqlite', 'android');
    expect(isSqliteMissingFromBuild(err)).toBe(true);
    expect(err.message).toMatch(/expo-sqlite is not in this build/i);
  });

  test('ignores other MissingModuleError modules', () => {
    expect(
      isSqliteMissingFromBuild(new MissingModuleError('expo-haptics', 'android')),
    ).toBe(false);
  });

  test('detects message string fallback', () => {
    expect(
      isSqliteMissingFromBuild(
        new Error('expo-sqlite is not in this build of the app.'),
      ),
    ).toBe(true);
  });

  test('Spanish short copy mentions native path', () => {
    expect(SQLITE_MISSING_SHORT_ES).toMatch(/npx expo run:android/);
  });
});
