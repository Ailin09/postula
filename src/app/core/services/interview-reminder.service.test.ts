import {
  ImportanceLevel,
  Notifications,
  TriggerType,
} from '@ng-native/expo/notifications';
import { injectService } from '@ng-native/testing';
import { expect, test, vi } from 'vitest';
import type { Interview } from '../../shared/models/interview.ts';
import {
  InterviewReminderService,
  reminderFireAt,
  reminderNotificationId,
} from './interview-reminder.service.ts';

function sampleInterview(overrides: Partial<Interview> = {}): Interview {
  return {
    id: 'int-1',
    applicationId: 'app-1',
    scheduledAt: new Date(Date.now() + 2 * 60 * 60_000).toISOString(),
    interviewType: 'rrhh',
    modality: 'remote',
    meetingUrl: null,
    notes: null,
    reminderMinutes: 30,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

test('reminderFireAt subtracts reminderMinutes', () => {
  const scheduled = new Date('2030-01-01T15:00:00.000Z');
  const interview = sampleInterview({
    scheduledAt: scheduled.toISOString(),
    reminderMinutes: 60,
  });
  expect(reminderFireAt(interview)?.toISOString()).toBe(
    '2030-01-01T14:00:00.000Z',
  );
});

test('reminderNotificationId is stable', () => {
  expect(reminderNotificationId('abc')).toBe('postula-interview-abc');
});

test('syncInterview schedules when permission granted via SOURCE fake', async () => {
  const scheduleNotificationAsync = vi.fn(async () => 'notif-1');
  const cancelScheduledNotificationAsync = vi.fn(async () => undefined);
  const setNotificationChannelAsync = vi.fn(async () => undefined);
  const setNotificationHandler = vi.fn(() => undefined);
  const getPermissionsAsync = vi.fn(async () => ({
    status: 'granted' as const,
    granted: true,
    canAskAgain: true,
  }));
  const requestPermissionsAsync = vi.fn(async () => ({
    status: 'granted' as const,
    granted: true,
    canAskAgain: true,
  }));

  const service = injectService(InterviewReminderService, {
    providers: [
      {
        provide: Notifications.SOURCE,
        useValue: {
          addNotificationReceivedListener: () => ({ remove() {} }),
          addNotificationResponseReceivedListener: () => ({ remove() {} }),
          addNotificationsDroppedListener: () => ({ remove() {} }),
          addPushTokenListener: () => ({ remove() {} }),
          getLastNotificationResponseAsync: async () => null,
          clearLastNotificationResponseAsync: async () => undefined,
          getPermissionsAsync,
          requestPermissionsAsync,
          scheduleNotificationAsync,
          cancelScheduledNotificationAsync,
          cancelAllScheduledNotificationsAsync: async () => undefined,
          getAllScheduledNotificationsAsync: async () => [],
          getNextTriggerDateAsync: async () => null,
          getPresentedNotificationsAsync: async () => [],
          dismissNotificationAsync: async () => undefined,
          dismissAllNotificationsAsync: async () => undefined,
          getBadgeCountAsync: async () => 0,
          setBadgeCountAsync: async () => false,
          getNotificationChannelsAsync: async () => [],
          getNotificationChannelAsync: async () => null,
          setNotificationChannelAsync,
          deleteNotificationChannelAsync: async () => undefined,
          getNotificationChannelGroupsAsync: async () => [],
          getNotificationChannelGroupAsync: async () => null,
          setNotificationChannelGroupAsync: async () => null,
          deleteNotificationChannelGroupAsync: async () => undefined,
          getNotificationCategoriesAsync: async () => [],
          setNotificationCategoryAsync: async () => [],
          deleteNotificationCategoryAsync: async () => undefined,
          setNotificationHandler,
          getExpoPushTokenAsync: async () => ({ data: 'x', type: 'expo' }),
          getDevicePushTokenAsync: async () => ({ data: 'x', type: 'android' }),
          unregisterForNotificationsAsync: async () => undefined,
          setAutoServerRegistrationEnabledAsync: async () => undefined,
          subscribeToTopicAsync: async () => undefined,
          unsubscribeFromTopicAsync: async () => undefined,
          registerTaskAsync: async () => undefined,
          unregisterTaskAsync: async () => undefined,
        },
      },
    ],
  });

  const ok = await service.syncInterview(sampleInterview());
  expect(ok).toBe(true);
  expect(scheduleNotificationAsync).toHaveBeenCalled();
  const firstCall = scheduleNotificationAsync.mock.calls[0] as unknown as [
    { identifier: string; trigger: { type: string } },
  ];
  expect(firstCall[0].identifier).toBe('postula-interview-int-1');
  expect(firstCall[0].trigger.type).toBe(TriggerType.DATE);
  expect(setNotificationChannelAsync).toHaveBeenCalled();
  expect(ImportanceLevel.HIGH).toBeTypeOf('number');
});

test('syncInterview skips schedule when permission denied', async () => {
  const scheduleNotificationAsync = vi.fn(async () => 'notif-1');
  const service = injectService(InterviewReminderService, {
    providers: [
      {
        provide: Notifications.SOURCE,
        useValue: {
          addNotificationReceivedListener: () => ({ remove() {} }),
          addNotificationResponseReceivedListener: () => ({ remove() {} }),
          addNotificationsDroppedListener: () => ({ remove() {} }),
          addPushTokenListener: () => ({ remove() {} }),
          getLastNotificationResponseAsync: async () => null,
          clearLastNotificationResponseAsync: async () => undefined,
          getPermissionsAsync: async () => ({
            status: 'denied' as const,
            granted: false,
            canAskAgain: false,
          }),
          requestPermissionsAsync: async () => ({
            status: 'denied' as const,
            granted: false,
            canAskAgain: false,
          }),
          scheduleNotificationAsync,
          cancelScheduledNotificationAsync: async () => undefined,
          cancelAllScheduledNotificationsAsync: async () => undefined,
          getAllScheduledNotificationsAsync: async () => [],
          getNextTriggerDateAsync: async () => null,
          getPresentedNotificationsAsync: async () => [],
          dismissNotificationAsync: async () => undefined,
          dismissAllNotificationsAsync: async () => undefined,
          getBadgeCountAsync: async () => 0,
          setBadgeCountAsync: async () => false,
          getNotificationChannelsAsync: async () => [],
          getNotificationChannelAsync: async () => null,
          setNotificationChannelAsync: async () => undefined,
          deleteNotificationChannelAsync: async () => undefined,
          getNotificationChannelGroupsAsync: async () => [],
          getNotificationChannelGroupAsync: async () => null,
          setNotificationChannelGroupAsync: async () => null,
          deleteNotificationChannelGroupAsync: async () => undefined,
          getNotificationCategoriesAsync: async () => [],
          setNotificationCategoryAsync: async () => [],
          deleteNotificationCategoryAsync: async () => undefined,
          setNotificationHandler: () => undefined,
          getExpoPushTokenAsync: async () => ({ data: 'x', type: 'expo' }),
          getDevicePushTokenAsync: async () => ({ data: 'x', type: 'android' }),
          unregisterForNotificationsAsync: async () => undefined,
          setAutoServerRegistrationEnabledAsync: async () => undefined,
          subscribeToTopicAsync: async () => undefined,
          unsubscribeFromTopicAsync: async () => undefined,
          registerTaskAsync: async () => undefined,
          unregisterTaskAsync: async () => undefined,
        },
      },
    ],
  });

  const ok = await service.syncInterview(sampleInterview());
  expect(ok).toBe(false);
  expect(scheduleNotificationAsync).not.toHaveBeenCalled();
  expect(service.lastMessage()).toMatch(/Sin permiso/i);
});
