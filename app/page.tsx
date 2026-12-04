import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { studyDays, studyWeeks } from "@/db/schema";
import { getChatGPTUser } from "./chatgpt-auth";
import { dayKey, type DayRecords } from "./daily-records";
import type { WeekRecords } from "./records";
import { StudyDesk } from "./study-desk";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getChatGPTUser();
  let records: WeekRecords = {};
  let days: DayRecords = {};
  let loadError = false;
  if (user) {
    try {
      const db = getDb();
      const [weekly, daily] = await Promise.all([
        db.select({ week: studyWeeks.week, record: studyWeeks.record })
          .from(studyWeeks).where(eq(studyWeeks.userId, user.userId)),
        db.select({ day: studyDays.day, activity: studyDays.activity, record: studyDays.record })
          .from(studyDays).where(eq(studyDays.userId, user.userId)),
      ]);
      records = Object.fromEntries(weekly.map(({ week, record }) => [week, record]));
      days = Object.fromEntries(daily.map(({ day, activity, record }) => [dayKey(day, activity), record]));
    } catch (error) {
      console.error("Could not open study records", error instanceof Error ? error.name : "unknown");
      loadError = true;
    }
  }
  return <StudyDesk initialRecords={records} initialDays={days} signedIn={Boolean(user)} loadError={loadError} />;
}
