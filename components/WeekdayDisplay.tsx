import { StyleSheet, Text, View } from "react-native";

import { Colors } from "@/constants/colors";
import type { Weekday } from "@/models/Habit";

const days: { label: string; value: Weekday }[] = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
];

type Props = {
  selected: Weekday[];
  color: string;
};

export default function WeekdayDisplay({ selected, color }: Props) {
  return (
    <View style={styles.listContainer}>
      {days.map((day) => {
        const isSelected = selected.includes(day.value);

        return (
          <View
            style={[styles.dayButton, isSelected && { backgroundColor: color }]}
            key={day.value}
          >
            <Text style={isSelected && styles.dayTextSelected}>
              {day.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  listContainer: {
    width: 300,
    flexDirection: "row",
  },
  dayButton: {
    padding: 3,
    borderRadius: 10,
  },
  dayTextSelected: {
    color: "white",
  },
});
