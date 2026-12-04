import { sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { studyDays } from "@/db/schema";
import { exercises } from "../../curriculum";
import { daysPerWeek, practiceDaysPerWeek, totalDays } from "../../curriculum/daily-plan";
import { readPatchRequest } from "../patch-request";

const exerciseIds = new Set(exercises.map(({ id }) => id));
const patchSchema = z.object({
  complete: z.boolean(),
  checks: z.record(z.string().regex(/^[0-4]$/), z.boolean()),
  minutes: z.number().int().min(0).max(1440),
  notes: z.string().max(4000),
}).strict().partial();

const payloadSchema = z.object({
  day: z.number().int().min(1).max(totalDays),
  activity: z.string(),
  patch: patchSchema,
}).refine(({ day, activity }) => {
  const isPractice = (day - 1) % daysPerWeek < practiceDaysPerWeek;
  return isPractice ? exerciseIds.has(activity) : activity === "research";
});

export async function PATCH(request: Request) {
  const input = await readPatchRequest(request);
  if (input instanceof Response) return input;
  const result = payloadSchema.safeParse(input.body);
  if (!result.success || !Object.keys(result.data.patch).length) {
    return Response.json({ error: "Invalid day update." }, { status: 400 });
  }

  const { day, activity, patch } = result.data;
  try {
    await getDb().insert(studyDays).values({ userId: input.userId, day, activity, record: patch })
      .onConflictDoUpdate({
        target: [studyDays.userId, studyDays.day, studyDays.activity],
        set: { record: sql`json_patch(${studyDays.record}, ${JSON.stringify(patch)})` },
      });
  } catch (error) {
    console.error("Could not save study day", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "The update could not be saved." }, { status: 503 });
  }
  return new Response(null, { status: 204 });
}
