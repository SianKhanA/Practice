"use client";

import { useCallback, useRef, useState } from "react";
import { dayKey, mergeDayPatch, type DayPatch, type DayRecords } from "./daily-records";
import type { WeekPatch, WeekRecords } from "./records";

type Update =
  | { kind: "week"; week: number; patch: WeekPatch }
  | { kind: "day"; day: number; activity: string; patch: DayPatch };

type SyncState = "saved" | "saving" | "failed";
const weekPreviewKey = "practice-lab-preview-v1";
const dayPreviewKey = "practice-lab-day-preview-v1";

function mergeUpdates(previous: Update | undefined, next: Update): Update {
  if (next.kind === "day") {
    return { ...next, patch: mergeDayPatch(previous?.kind === "day" ? previous.patch : undefined, next.patch) };
  }
  return { ...next, patch: { ...(previous?.kind === "week" ? previous.patch : undefined), ...next.patch } };
}

export function useStudyRecords(initialRecords: WeekRecords, initialDays: DayRecords, signedIn: boolean, readOnly: boolean) {
  const [records, setRecords] = useState(initialRecords);
  const [days, setDays] = useState(initialDays);
  const current = useRef({ records: initialRecords, days: initialDays });
  const [syncState, setSyncState] = useState<SyncState>("saved");
  const pending = useRef(new Map<string, Update>());
  const saving = useRef(false);

  const loadPreview = useCallback(() => {
    const savedRecords = window.localStorage.getItem(weekPreviewKey);
    const savedDays = window.localStorage.getItem(dayPreviewKey);
    const local = {
      records: savedRecords ? JSON.parse(savedRecords) as WeekRecords : current.current.records,
      days: savedDays ? JSON.parse(savedDays) as DayRecords : current.current.days,
    };
    current.current = local;
    setRecords(local.records);
    setDays(local.days);
    return local;
  }, []);

  async function sync() {
    if (saving.current || !pending.current.size) return;
    saving.current = true;
    setSyncState("saving");
    try {
      for (const [key, update] of pending.current) {
        pending.current.delete(key);
        try {
          const { kind, ...body } = update;
          const response = await fetch(`/api/${kind}s`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            keepalive: true,
          });
          if (!response.ok) throw new Error("Save failed");
        } catch (error) {
          const newer = pending.current.get(key);
          pending.current.set(key, newer ? mergeUpdates(update, newer) : update);
          throw error;
        }
      }
      setSyncState("saved");
    } catch {
      setSyncState("failed");
    } finally {
      saving.current = false;
    }
  }

  function storeUpdate(update: Update) {
    if (readOnly) return;
    let key: string;
    if (update.kind === "week") {
      const { week, patch } = update;
      const previous = current.current.records;
      const next = { ...previous, [week]: { ...previous[week], ...patch } };
      current.current.records = next;
      setRecords(next);
      key = `week:${week}`;
    } else {
      const { day, activity, patch } = update;
      key = dayKey(day, activity);
      const previous = current.current.days;
      const next = { ...previous, [key]: mergeDayPatch(previous[key], patch) };
      current.current.days = next;
      setDays(next);
    }

    if (signedIn) {
      pending.current.set(key, mergeUpdates(pending.current.get(key), update));
      void sync();
    } else {
      try {
        const localKey = update.kind === "week" ? weekPreviewKey : dayPreviewKey;
        const content = update.kind === "week" ? current.current.records : current.current.days;
        window.localStorage.setItem(localKey, JSON.stringify(content));
        setSyncState("saved");
      } catch {
        setSyncState("failed");
      }
    }
  }

  return { records, days, loadPreview, syncState, sync, storeUpdate };
}
