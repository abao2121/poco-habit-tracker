import { useEffect, useState } from "react";
import { Pressable, Switch, StyleSheet, Text, View } from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import * as Notifications from "expo-notifications";
import { Colors } from "@/constants/colors";
import {
  getReminderTime,
  getReminderEnabled,
  scheduleDailyReminder,
  disableDailyReminder,
} from "@/services/reminderNotification";

export default function SettingsScreen() {
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState(new Date());
  const [notifications, setNotifications] = useState<
    Notifications.NotificationRequest[]
  >([]);

  const onChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    if (selectedDate) {
      setReminderTime(selectedDate);
    }
  };

  async function saveReminderSettings() {
    if (remindersEnabled) {
      const notificationId = await scheduleDailyReminder(reminderTime);

      if (notificationId) {
        alert("notification has been scheduled!");
      }
    } else {
      await disableDailyReminder();
      alert("notification has been disabled!");
    }
    await getActiveNotifications();
  }

  async function getActiveNotifications() {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    setNotifications(scheduled);
  }

  useEffect(() => {
    async function loadSettings() {
      const savedReminderTime = await getReminderTime();
      const savedReminderEnabled = await getReminderEnabled();
      await getActiveNotifications();
      setReminderTime(savedReminderTime);
      setRemindersEnabled(savedReminderEnabled);
    }

    loadSettings();
  }, []);
  return (
    <View style={styles.screen}>
      <View style={styles.settingRow}>
        <Text>Reminder Enabled</Text>
        <Switch
          style={styles.switch}
          value={remindersEnabled}
          onValueChange={(enabled) => {
            setRemindersEnabled(enabled);
          }}
          trackColor={{
            true: Colors.primaryBlueTranslucent,
          }}
          thumbColor={remindersEnabled ? Colors.primaryBlue : Colors.gray}
        />
      </View>
      <View style={styles.settingRow}>
        <Text>Time</Text>
        <DateTimePicker
          value={reminderTime}
          mode={"time"}
          display="default"
          onChange={onChange}
        />
      </View>
      <Pressable style={styles.button} onPress={saveReminderSettings}>
        <Text style={{ color: "white" }}>Set Reminder</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    gap: 20,
  },
  button: {
    backgroundColor: Colors.primaryBlue,
    padding: 5,
    borderRadius: 5,
  },
  settingRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
  },
  switch: {
    transform: [{ scale: 1.1 }],
  },
});
