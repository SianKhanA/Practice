import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { studyWeeks } from "@/db/schema";
import { getChatGPTUser } from "./chatgpt-auth";
import { StudyDesk } from "./study-desk";
import type { WeekRecords } from "./records";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getChatGPTUser();
  let records: WeekRecords = {};
  let loadError = false;
  if (user) {
    try {
      const rows = await getDb().select({ week: studyWeeks.week, record: studyWeeks.record })
        .from(studyWeeks).where(eq(studyWeeks.userId, user.userId));
      records = Object.fromEntries(rows.map(({ week, record }) => [week, record]));
    } catch (error) {
      console.error("Could not open study records", error instanceof Error ? error.name : "unknown");
      loadError = true;
    }
  }
  return <StudyDesk initialRecords={records} signedIn={Boolean(user)} loadError={loadError} />;
}
