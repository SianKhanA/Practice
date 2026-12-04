import { exercises, weeks } from "./curriculum";

export const statuses = [
  { id: "todo", label: "To do" },
  { id: "working", label: "In progress" },
  { id: "complete", label: "Complete" },
] as const;
export type WeekStatus = typeof statuses[number]["id"];

export type WeekRecord = {
  exerciseId: string;
  target: number;
  focus: string;
  status: WeekStatus;
  checks: [boolean, boolean, boolean];
  hours: number;
  hints: string;
  expected: string;
  reflection: string;
  research: string;
  assessment: "none" | "review" | "understood";
};

export type WeekPatch = Partial<WeekRecord>;
export type WeekRecords = Partial<Record<number, WeekPatch>>;
export type JournalDraft = Partial<Pick<WeekRecord, "hints" | "expected" | "reflection" | "research">> & { hours?: string };

const exerciseMap = new Map(exercises.map((exercise) => [exercise.id, exercise]));

export function getWeek(records: WeekRecords, week: number): WeekRecord {
  return {
    exerciseId: weeks[week - 1].exercise.id,
    target: 7,
    focus: "",
    status: "todo",
    checks: [false, false, false],
    hours: 0,
    hints: "",
    expected: "",
    reflection: "",
    research: "",
    assessment: "none",
    ...records[week],
  };
}

export function exerciseFor(record: WeekRecord, week: number) {
  return exerciseMap.get(record.exerciseId) ?? weeks[week - 1].exercise;
}
