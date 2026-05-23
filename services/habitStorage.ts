import Habit from "@/models/Habit";
import AsyncStorage from "@react-native-async-storage/async-storage";

const HABITS_KEY = "habits";

export async function saveHabits(habits: Habit[]) {
  const serializedHabits = habits.map((habit) => ({
    ...habit,
    datesCompleted: Array.from(habit.datesCompleted),
  }));

  await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(serializedHabits));
}

export async function loadHabits(): Promise<Habit[]> {
  const value = await AsyncStorage.getItem(HABITS_KEY);

  if (!value) {
    return [];
  }

  const parsed = JSON.parse(value);
  return parsed.map(
    (habit: Habit) =>
      new Habit(
        habit.title,
        habit.description,
        habit.daysOfWeek,
        new Date(habit.dateCreated),
        habit.streak,
        Array.from(habit.datesCompleted ?? []),
        habit.color,
      )
  );
}
