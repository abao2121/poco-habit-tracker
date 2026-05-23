import React, { useState, useCallback } from "react";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import WeekdayPicker from "@/components/WeekdayPicker";
import { Colors } from "@/constants/colors";
import type { Weekday } from "@/models/Habit";

import Habit from "@/models/Habit";
import { loadHabits, saveHabits } from "@/services/habitStorage";

export default function AddScreen() {
  const [titleText, setTitleText] = useState("");
  const [descriptionText, setDescriptionText] = useState("");
  const [selectedDays, setSelectedDays] = useState<Weekday[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);

  async function fetchHabits() {
    const loadedHabits = await loadHabits();
    setHabits(loadedHabits);
  }

  async function addHabit(newHabit: Habit) {
    const title = newHabit.title.trim().toLowerCase();

    const titleExists = habits.some(
      (habit) => habit.title.trim().toLowerCase() === title,
    );

    if (titleExists) {
      alert("A habit with this title already exists.");
      return;
    }
    const nextHabits = [...habits, newHabit];

    setHabits(nextHabits);
    await saveHabits(nextHabits);
    alert(`Habit has been added!`);
    router.back();
  }

  function clearScreen() {
    setTitleText("");
    setDescriptionText("");
    setSelectedDays([]);
  }

  //initializing Habits on tab load
  useFocusEffect(
    useCallback(() => {
      fetchHabits();
    }, []),
  );

  function toggleDay(day: Weekday) {
    setSelectedDays((current) => {
      if (current.includes(day)) {
        return current.filter((selectedDay) => selectedDay !== day);
      }
      return [...current, day];
    });
  }

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>Title</Text>
      <TextInput
        style={styles.input}
        placeholder=""
        onChangeText={(newText) => setTitleText(newText)}
        value={titleText}
      />
      <Text>Description</Text>
      <TextInput
        style={styles.input}
        placeholder=""
        onChangeText={(newText) => setDescriptionText(newText)}
        value={descriptionText}
      />
      <WeekdayPicker selected={selectedDays} onToggleDay={toggleDay} />
      <View style={styles.buttonsContainer}>
        <Pressable
          style={styles.button}
          onPress={() => {
            if (titleText) {
              addHabit(
                new Habit(titleText, descriptionText, selectedDays, new Date()),
              );
              console.log(habits);
            } else {
              alert("Missing title");
            }
          }}
        >
          <Text style={styles.buttonText}>Add Habit</Text>
        </Pressable>
        <Pressable style={styles.clearButton} onPress={clearScreen}>
          <Text style={styles.buttonText}>Clear</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 40,
    width: 300,
    margin: 12,
    borderWidth: 1,
    borderRadius: 3,
    borderColor: "lightgray",
    padding: 10,
  },
  buttonsContainer: {
    flexDirection: "row",
    gap: 10,
  },
  buttonText: {
    color: "white",
  },
  button: {
    marginTop: 30,
    padding: 10,
    borderRadius: 10,
    backgroundColor: Colors.primaryBlue,
    alignSelf: "flex-start",
    alignItems: "center",
  },
  clearButton: {
    marginTop: 30,
    padding: 10,
    borderRadius: 10,
    backgroundColor: Colors.primaryRed,
    alignSelf: "flex-start",
    alignItems: "center",
  },
});
