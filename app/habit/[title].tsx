import { useLocalSearchParams, router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Colors } from "@/constants/colors";
import ColorPicker from "@/components/ColorPicker";
import Habit from "@/models/Habit";
import { loadHabits, saveHabits } from "@/services/habitStorage";

export default function HabitDetailsScreen() {
  const { title } = useLocalSearchParams<{ title: string }>();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habit, setHabit] = useState<Habit | null>(null);
  const [colorPickerVisible, setColorPickerVisible] = useState<boolean>(true);
  const [selectedColor, setSelectedColor] = useState(Colors.primaryBlue);

  async function deleteHabit(title: string) {
    const nextHabits = habits.filter((value) => value.title !== title);

    setHabits(nextHabits);
    await saveHabits(nextHabits);
    router.back();
  }

  useEffect(() => {
    async function loadHabit() {
      const habits = await loadHabits();
      const foundHabit = habits.find((habit) => habit.title === title);
      setHabits(habits);
      setHabit(foundHabit ?? null);
      setSelectedColor(foundHabit?.color ?? Colors.primaryBlue);
    }
    loadHabit();
  }, [title]);

  async function onColorSelected(color: string) {
    if (!habit) {
      return;
    }
    setSelectedColor(color);

    const nextHabits = habits.map((currentHabit) => {
      if (currentHabit.title !== habit.title) {
        return currentHabit;
      }
      const nextHabit = new Habit(
        currentHabit.title,
        currentHabit.description,
        currentHabit.daysOfWeek,
        currentHabit.dateCreated,
        currentHabit.streak,
        Array.from(currentHabit.datesCompleted),
        color,
      );
      return nextHabit;
    });
    const nextHabit = nextHabits.find(
      (currentHabit) => currentHabit.title === habit.title,
    );

    setHabits(nextHabits);
    setHabit(nextHabit ?? null);
    await saveHabits(nextHabits);
  }

  if (!habit) {
    return (
      <View>
        <Text>Habit not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.screen]}>
      <View style={[styles.header, { backgroundColor: habit.color }]}></View>
      <View style={[styles.titleContainer, { backgroundColor: habit.color }]}>
        <Text style={styles.titleText}>{habit.title}</Text>
      </View>
      <View style={[styles.container]}>
        <Text>{habit.description}</Text>
        <Text>Completed: {Array.from(habit.datesCompleted).join(", ")}</Text>
        <ColorPicker
          isVisible={colorPickerVisible}
          selectedColor={selectedColor}
          colorSelected={onColorSelected}
        />
        <View></View>
        <Pressable
          style={styles.button}
          onPress={() => {
            deleteHabit(habit.title);
          }}
        >
          <Text style={styles.buttonText}>Delete Habit</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    height: 100,
  },
  titleContainer: {
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  titleText:{
    color: "white",
    fontSize: 25
  },
  container: {
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
  },
  button: {
    backgroundColor: Colors.primaryRed,
    padding: 3,
    borderRadius: 5,
  },
  buttonText: {
    color: "white",
  },
});
