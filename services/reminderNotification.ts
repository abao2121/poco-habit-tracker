import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";

const REMINDER_TIME_KEY = "reminderTime";
const NOTIFICATION_ID_KEY = "notification";
const NOTIFICATION_ENABLED_KEY = "notificationEnabled";
const NOTIFICATION_CHANNEL_ID = "daily-reminders";

type ReminderTime = {
  hour: number;
  minute: number;
};

function dateToReminderTime(date: Date): ReminderTime {
  const reminderTime: ReminderTime = {
    hour: date.getHours(),
    minute: date.getMinutes(),
  };
  return reminderTime;
}

export async function saveReminderTime(date: Date) {
  const reminderTime: ReminderTime = {
    hour: date.getHours(),
    minute: date.getMinutes(),
  };

  await AsyncStorage.setItem(REMINDER_TIME_KEY, JSON.stringify(reminderTime));
}

export async function getReminderTime(): Promise<Date> {
  const value = await AsyncStorage.getItem(REMINDER_TIME_KEY);

  if (value === null) {
    const defaultTime = new Date();
    defaultTime.setHours(9, 0, 0, 0);
    return defaultTime;
  }

  const reminderTime = JSON.parse(value) as ReminderTime;
  const date = new Date();
  date.setHours(reminderTime.hour, reminderTime.minute, 0, 0);
  return date;
}

export async function saveReminderEnabled(enabled: boolean) {
  await AsyncStorage.setItem(NOTIFICATION_ENABLED_KEY, String(enabled));
}

export async function getReminderEnabled(): Promise<boolean> {
  const value = await AsyncStorage.getItem(NOTIFICATION_ENABLED_KEY);
  return value === "true";
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function scheduleDailyReminder(date: Date) {
  const permission = await Notifications.requestPermissionsAsync();

  if (!permission.granted) {
    return null;
  }

  const previousNotificationID =
    await AsyncStorage.getItem(NOTIFICATION_ID_KEY);
  if (previousNotificationID) {
    Notifications.cancelScheduledNotificationAsync(previousNotificationID);
  }
  const reminderTime = dateToReminderTime(date);
  const hour = reminderTime.hour;
  const minute = reminderTime.minute;

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "poco",
      body: "log your habits for today",
      data: {
        url: "/today",
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: NOTIFICATION_CHANNEL_ID,
    },
  });

  await saveReminderTime(date);
  await saveReminderEnabled(true);
  await AsyncStorage.setItem(NOTIFICATION_ID_KEY, notificationId);

  return notificationId;
}

export async function disableDailyReminder() {
  const notificationId = await AsyncStorage.getItem(NOTIFICATION_ID_KEY);

  if (notificationId !== null) {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    await AsyncStorage.removeItem(NOTIFICATION_ID_KEY);
  }

  await saveReminderEnabled(false);
}
