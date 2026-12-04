export type DayRecord = {
  complete: boolean;
  checks: Partial<Record<number, boolean>>;
  minutes: number;
  notes: string;
};

export type DayPatch = Partial<DayRecord>;
export type DayRecords = Partial<Record<string, DayPatch>>;
export type DayDraft = { minutes?: string; notes?: string };

export function dayKey(day: number, activity: string) {
  return `${day}:${activity}`;
}

export function mergeDayPatch(previous: DayPatch | undefined, patch: DayPatch): DayPatch {
  if (!patch.checks) return { ...previous, ...patch };
  return { ...previous, ...patch, checks: { ...previous?.checks, ...patch.checks } };
}

export function hasDayProgress(record: DayPatch | undefined) {
  return Boolean(record && (record.complete || record.minutes || record.notes?.trim() ||
    Object.values(record.checks ?? {}).some(Boolean)));
}
