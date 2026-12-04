import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { WeekPatch } from "../app/records";

export const studyWeeks = sqliteTable("study_weeks", {
  userId: text("user_id").notNull(),
  week: integer("week").notNull(),
  record: text("record", { mode: "json" }).$type<WeekPatch>().notNull(),
}, (table) => [primaryKey({ columns: [table.userId, table.week] })]);
