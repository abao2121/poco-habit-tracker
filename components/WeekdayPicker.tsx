import { Pressable, StyleSheet, Text, View } from "react-native";

import { Colors } from "@/constants/colors";
import type { Weekday } from "@/models/Habit";

type Props = {
  selected: Weekday[];
  onToggleDay: (day: Weekday) => void;
};

const days: { label: string; value: Weekday }[] = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
];

export default function WeekdayPicker({ selected, onToggleDay }: Props) {
  return (
    <View style={styles.listContainer}>
      {days.map((day) => {
        const isSelected = selected.includes(day.value);

        return (
          <Pressable
            style={[styles.dayButton, isSelected && styles.dayButtonSelected]}
            key={day.value}
            onPress={() => onToggleDay(day.value)}
          >
            <Text style={isSelected && styles.dayTextSelected}>
              {day.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  listContainer: {
    width: 300,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
  },
  dayButton: {
    padding: 5,
    borderRadius: 10,
  },
  dayButtonSelected: {
    backgroundColor: Colors.primaryBlueTranslucent,
  },
  dayTextSelected: {
    color: "white",
  },
});
