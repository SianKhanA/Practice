import { sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { studyWeeks } from "@/db/schema";
import { getChatGPTUser } from "../../chatgpt-auth";
import { exercises, weeks } from "../../curriculum";
import type { WeekPatch } from "../../records";

const note = z.string().max(4000);
const exerciseIds = new Set(exercises.map(({ id }) => id));
const patchSchema = z.object({
  exerciseId: z.string().refine((id) => exerciseIds.has(id)),
  target: z.number().int().min(5).max(10),
  focus: z.string().max(240),
  status: z.enum(["todo", "working", "complete"]),
  checks: z.tuple([z.boolean(), z.boolean(), z.boolean()]),
  hours: z.number().min(0).max(168),
  hints: note,
  expected: note,
  reflection: note,
  research: note,
  assessment: z.enum(["none", "review", "understood"]),
}).strict().partial();

const payloadSchema = z.object({
  week: z.number().int().min(1).max(weeks.length),
  patch: patchSchema,
});

export async function PATCH(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Sign in to save progress." }, { status: 401 });
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Expected JSON." }, { status: 415 });
  }
  let body: unknown;
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).length > 64_000) {
      return Response.json({ error: "The update is too large." }, { status: 413 });
    }
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const result = payloadSchema.safeParse(body);
  if (!result.success || !Object.keys(result.data.patch).length) {
    return Response.json({ error: "Invalid week update." }, { status: 400 });
  }
  const { week, patch } = result.data;

  try {
    // Merge independent fields in one statement so concurrent updates to notes
    // and exercise progress do not replace one another.
    const record: WeekPatch = patch;
    await getDb().insert(studyWeeks).values({ userId: user.userId, week, record })
      .onConflictDoUpdate({
        target: [studyWeeks.userId, studyWeeks.week],
        set: { record: sql`json_patch(${studyWeeks.record}, ${JSON.stringify(record)})` },
      });
  } catch (error) {
    console.error("Could not save study week", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "The update could not be saved." }, { status: 503 });
  }
  return new Response(null, { status: 204 });
}
