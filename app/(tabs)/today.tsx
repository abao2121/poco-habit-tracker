import React, { useState, useCallback } from "react";
import { Pressable, ScrollView, View, StyleSheet, Text } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import Habit from "@/models/Habit";
import { loadHabits, saveHabits } from "@/services/habitStorage";
import {
  getPreviousAccessDate,
  saveCurrentDate,
} from "@/services/currentDateStorage";
import { Colors } from "@/constants/colors";
import Ionicons from "@expo/vector-icons/Ionicons";

type habitState = "complete" | "incomplete";

export default function TodayScreen() {
  const [allHabits, setAllHabits] = useState<Habit[]>([]);
  const [todaysHabits, setTodaysHabits] = useState<Habit[]>([]);
  const [completedHabits, setCompletedHabits] = useState<Set<Habit>>(new Set());
  const [selectedHabits, setSelectedHabits] = useState<Set<Habit>>(new Set());
  const [todaysDate, setTodaysDate] = useState<Date>(new Date());
  const [activeView, setActiveView] = useState<habitState>("incomplete");

  function updateActiveView(nextView: "complete" | "incomplete") {
    setActiveView(nextView);
    setSelectedHabits(new Set());
  }

  //initializing Habits on tab load
  useFocusEffect(
    useCallback(() => {
      async function runDailyCheck() {
        const previousDate = await getPreviousAccessDate();
        const today = new Date();
        setTodaysDate(today);

        if (previousDate !== today.toISOString().slice(0, 10)) {
          saveCurrentDate(today);
        }

        const loadedHabits = await loadHabits();
        setAllHabits(loadedHabits);
        const habitsToday = loadedHabits.filter((habit) =>
          habit.isScheduled(today),
        );
        const habitsTodayCompleted = habitsToday.filter((habit) =>
          habit.isCompleted(today),
        );
        setCompletedHabits(new Set(habitsTodayCompleted));
        setTodaysHabits(habitsToday);
      }
      runDailyCheck();
    }, []),
  );

  function toggleSelected(habit: Habit) {
    setSelectedHabits((current) => {
      const next = new Set(current);

      if (next.has(habit)) {
        next.delete(habit);
      } else {
        next.add(habit);
      }
      return next;
    });
  }

  async function markSelectedHabits(state: habitState) {
    const selectedTitles = new Set(
      Array.from(selectedHabits).map((habit) => habit.title),
    );

    const nextAllHabits = allHabits.map((habit) => {
      if (!selectedTitles.has(habit.title)) {
        return habit;
      }

      const nextHabit = new Habit(
        habit.title,
        habit.description,
        habit.daysOfWeek,
        habit.dateCreated,
        habit.streak,
        Array.from(habit.datesCompleted),
      );
      if (state === "incomplete") {
        nextHabit.addCompletedDate(todaysDate);
      } else {
        nextHabit.removeCompletedDate(todaysDate);
      }
      return nextHabit;
    });
    const nextTodaysHabits = nextAllHabits.filter((habit) =>
      habit.isScheduled(todaysDate),
    );
    const nextTodaysHabitsCompleted = nextTodaysHabits.filter((habit) =>
      habit.isCompleted(todaysDate),
    );

    setAllHabits(nextAllHabits);
    setTodaysHabits(nextTodaysHabits);
    setCompletedHabits(new Set(nextTodaysHabitsCompleted));
    setSelectedHabits(new Set());
    await saveHabits(nextAllHabits);
  }

  const viewConfig = {
    complete: {
      matchesHabit: (habit: Habit) => completedHabits.has(habit),
      ionicon: <Ionicons name={"close"} color={Colors.primaryBlue} size={24} />,
    },
    incomplete: {
      matchesHabit: (habit: Habit) => !completedHabits.has(habit),
      ionicon: (
        <Ionicons
          name={"checkmark-sharp"}
          color={Colors.primaryBlue}
          size={24}
        />
      ),
    },
  };

  const visibleHabits = todaysHabits.filter((habit) =>
    viewConfig[activeView].matchesHabit(habit),
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.buttonsContainer}>
          <Pressable
            style={[
              styles.inactiveViewButton,
              activeView === "complete" && {
                backgroundColor: Colors.primaryBlue,
              },
            ]}
            onPress={() => updateActiveView("complete")}
          >
            <Text style={activeView === "complete" && { color: "white" }}>
              Completed
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.inactiveViewButton,
              activeView === "incomplete" && {
                backgroundColor: Colors.primaryRed,
              },
            ]}
            onPress={() => setActiveView("incomplete")}
          >
            <Text style={activeView === "incomplete" && { color: "white" }}>
              Incomplete
            </Text>
          </Pressable>
        </View>
        <Pressable onPress={() => markSelectedHabits(activeView)}>
          {viewConfig[activeView].ionicon}
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        {visibleHabits.map((habit) => {
          const isSelected = selectedHabits.has(habit);
          const isCompleted = completedHabits.has(habit);

          return (
            <Pressable
              key={habit.title}
              style={[
                styles.habitContainer,
                isCompleted && styles.completedHabitContainer,
                isSelected && {
                  backgroundColor: Colors.primaryBlueTranslucent,
                },
              ]}
              onPress={() => toggleSelected(habit)}
            >
              <Pressable
                style={styles.circleButton}
                onPress={() => toggleSelected(habit)}
              >
                {isSelected && <View style={styles.innerCircle}></View>}
              </Pressable>
              <Text>{habit.title}</Text>
              <Text>{Array.from(habit.datesCompleted).join(", ")}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    height: 90,
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingRight: 20,
    paddingLeft: 20,
  },
  buttonsContainer: {
    flexDirection: "row",
    gap: 10,
  },
  activeViewButton: {
    backgroundColor: Colors.primaryBlue,
    borderRadius: 3,
    padding: 2,
  },
  inactiveViewButton: {
    borderRadius: 3,
    backgroundColor: "white",
    padding: 2,
  },
  activeViewText: {
    color: "white",
  },
  container: {
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 7,
    marginTop: 15,
  },
  habitContainer: {
    flexDirection: "row",
    width: 390,
    minHeight: 40,
    borderColor: "lightgray",
    borderRadius: 5,
    borderWidth: 1,
    padding: 10,
    gap: 30,
  },
  completedHabitContainer: {
    backgroundColor: Colors.primaryBlueTranslucent2,
  },
  circleButton: {
    width: 16,
    height: 16,
    borderRadius: 42,
    borderColor: "gray",
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  innerCircle: {
    width: 7,
    height: 7,
    borderRadius: 42,
    backgroundColor: "gray",
  },
});
