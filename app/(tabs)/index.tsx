import React, { useState, useCallback } from "react";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Habit from "@/models/Habit";
import { loadHabits, saveHabits } from "@/services/habitStorage";
import WeekdayDisplay from "@/components/WeekdayDisplay";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors } from "@/constants/colors";

export default function Index() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [expandedHabitTitles, setExpandedHabitTitles] = useState<Set<string>>(
    new Set(),
  );

  async function fetchHabits() {
    const loadedHabits = await loadHabits();
    setHabits(loadedHabits);
  }

  function toggleExpanded(title: string) {
    setExpandedHabitTitles((current) => {
      const next = new Set(current);

      if (next.has(title)) {
        next.delete(title);
      } else {
        next.add(title);
      }

      return next;
    });
  }

  useFocusEffect(
    useCallback(() => {
      fetchHabits();
    }, []),
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}></View>
      <View style={styles.settingsContainer}>
        <Pressable
          onPress={() => {
            router.push("/settings");
          }}
        >
          <Ionicons name={"settings-outline"} size={25} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        {habits.map((habit, index) => {
          const isExpanded = expandedHabitTitles.has(habit.title);
          const streak = habit.calculateStreak();

          return (
            <Pressable
              key={`${habit.title}-${index}`}
              style={[styles.habitContainer]}
              onPress={() => toggleExpanded(habit.title)}
            >
              <View style={styles.habitHeader}>
                <Text>{habit.title}</Text>
                <View style={styles.streakContainer}>
                  <Text>{streak}</Text>
                  {streak >= 0 && <Text>🔥</Text>}
                </View>
              </View>

              {isExpanded && (
                <View style={styles.expandedContent}>
                  <Text>{habit.description}</Text>
                  <Text>
                    Days:{" "}
                    {habit.daysOfWeek.length > 0
                      ? habit.daysOfWeek.join(", ")
                      : "None"}
                  </Text>
                  <WeekdayDisplay
                    selected={habit.daysOfWeek}
                    color={habit.color}
                  />
                  <Text>Created: {habit.dateCreated.toLocaleDateString()}</Text>
                  <Pressable
                    style={[styles.button, { backgroundColor: habit.color }]}
                    onPress={() => {
                      router.push({
                        pathname: "/habit/[title]",
                        params: { title: habit.title },
                      });
                    }}
                  >
                    <Text style={[styles.buttonText]}>View Details</Text>
                  </Pressable>
                </View>
              )}
            </Pressable>
          );
        })}
        <Pressable
          style={styles.addContainer}
          onPress={() => router.push("/habit/add")}
        >
          <Ionicons name={"add-circle-outline"} size={30} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    height: 60,
  },
  settingsContainer: {
    marginRight: 25,
    alignItems: "flex-end",
  },
  container: {
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  habitContainer: {
    width: 390,
    minHeight: 40,
    backgroundColor: Colors.backgroundLightGray,
    borderRadius: 5,
    padding: 10,
  },
  streakContainer: {
    flexDirection: "row",
  },
  habitHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  expandedContent: {
    gap: 6,
    marginTop: 10,
  },
  button: {
    borderRadius: 5,
    paddingLeft: 2,
    paddingRight: 2,
    alignSelf: "flex-end",
  },
  buttonText: {
    color: "white",
  },
  addContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
});
