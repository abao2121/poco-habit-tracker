import { Colors } from "@/constants/colors";

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export default class Habit {
  title: string;
  description: string;
  daysOfWeek: Weekday[];

  dateCreated: Date;

  datesCompleted: Set<string> = new Set();
  streak: number;

  color: string;

  constructor(
    title: string,
    description: string,
    selectedDays: Weekday[],
    dateNow: Date,
    streak = 0,
    datesCompleted: string[] = [],
    color = Colors.primaryBlue,
  ) {
    this.title = title;
    this.description = description;
    this.daysOfWeek = selectedDays;
    this.dateCreated = dateNow;
    this.streak = streak;
    this.datesCompleted = new Set(datesCompleted);
    this.color = color;
  }

  addCompletedDate(date: Date) {
    this.datesCompleted.add(toDateKey(date));
  }

  removeCompletedDate(date: Date) {
    this.datesCompleted.delete(toDateKey(date));
  }

  isCompleted(date: Date): boolean {
    const completedDaysSet = new Set(this.datesCompleted);
    return completedDaysSet.has(toDateKey(date));
  }

  isScheduled(date: Date): boolean {
    const selectedDaysSet: Set<Weekday> = new Set(this.daysOfWeek);
    return selectedDaysSet.has(date.getDay() as Weekday);
  }

  calculateStreak(): number {
    if (this.daysOfWeek.length === 0) {
      return 0;
    }

    const selectedDaysSet: Set<Weekday> = new Set(this.daysOfWeek);

    const datesCompletedSet = new Set(this.datesCompleted); //slicing date to just year-month-day

    const cursor = new Date();
    cursor.setDate(cursor.getDate() - 1); //start streak count from yesterday
    let streak = 0;

    while (true) {
      if (selectedDaysSet.has(cursor.getDay() as Weekday)) {
        const cursorDateKey = toDateKey(cursor);
        if (datesCompletedSet.has(cursorDateKey)) {
          streak += 1;
        } else {
          break;
        }
      }
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }
}

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function calculateStreak(
  datesCompleted: Date[],
  selectedDays: Weekday[],
): number {
  if (selectedDays.length === 0) {
    return 0;
  }

  const selectedDaysSet: Set<Weekday> = new Set(selectedDays);

  const datesCompletedSet = new Set(
    datesCompleted.map((date) => toDateKey(date)),
  );

  const cursor = new Date();
  let streak = 0;

  while (true) {
    if (selectedDaysSet.has(cursor.getDay() as Weekday)) {
      const cursorDateKey = toDateKey(cursor);
      if (datesCompletedSet.has(cursorDateKey)) {
        streak += 1;
      } else {
        break;
      }
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
