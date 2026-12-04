import { weekLabel, weeks } from "./index";
import type { DayOutline } from "./day-types";
import { churnDays, firstResearchDays, insuranceDays } from "./first-fortnight";
import { practiceDays } from "./practice-days";
import { researchHours } from "./research";
import { researchDays } from "./research-days";

export const daysPerWeek = 7;
export const practiceDaysPerWeek = 5;
export const totalDays = weeks.length * daysPerWeek;
export const dayLabel = (day: number) => `Day ${String(day).padStart(2, "0")}`;
export const weekForDay = (day: number) => Math.floor((day - 1) / daysPerWeek) + 1;
export const firstDayOfWeek = (week: number) => (week - 1) * daysPerWeek + 1;

export type StudyDay = Omit<DayOutline, "steps"> & {
  day: number;
  activity: string;
  track: "practice" | "research";
  minutes: number;
  steps: { minutes: number; task: string }[];
};

function divideMinutes(minutes: number, weights: readonly number[]) {
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  let previous = 0;
  let weightSoFar = 0;
  return weights.map((weight) => {
    weightSoFar += weight;
    const next = Math.round(minutes * weightSoFar / weightTotal);
    const duration = next - previous;
    previous = next;
    return duration;
  });
}

function outlineFromSession([title, prepare, work, outcome]: readonly [string, string, string, string]): DayOutline {
  return { title, steps: [[15, prepare], [45, work]], outcome };
}

export function planWeek(week: number, activity: string, hours: number): StudyDay[] {
  const slot = weeks[week - 1];
  const exercise = Object.hasOwn(practiceDays, activity) || activity === "insurance" || activity === "churn" ? activity : slot.exercise.id;
  const practice = exercise === "insurance" ? insuranceDays : exercise === "churn" ? churnDays :
    practiceDays[exercise].map(outlineFromSession);
  const research = week <= 2 ? firstResearchDays[week - 1] : researchDays[week - 3].map(outlineFromSession);
  const budget = researchHours(slot.month, hours);
  const practiceMinutes = divideMinutes((hours - budget) * 60, practice.map(() => 1));
  const researchMinutes = divideMinutes(budget * 60, research.map(() => 1));

  return [...practice, ...research].map(({ steps, ...outline }, index) => {
    const isPractice = index < practiceDaysPerWeek;
    const minutes = isPractice ? practiceMinutes[index] : researchMinutes[index - practiceDaysPerWeek];
    const timed = divideMinutes(minutes, steps.map(([weight]) => weight));
    return {
      ...outline,
      day: firstDayOfWeek(week) + index,
      activity: isPractice ? exercise : "research",
      track: isPractice ? "practice" : "research",
      minutes,
      steps: steps.map(([, task], step) => ({ minutes: timed[step], task })),
    };
  });
}

export function sessionLabel(day: number) {
  return `${dayLabel(day)} · ${weekLabel(weekForDay(day))}`;
}
