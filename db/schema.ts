import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { WeekPatch } from "../app/records";
import type { DayPatch } from "../app/daily-records";

export const studyWeeks = sqliteTable("study_weeks", {
  userId: text("user_id").notNull(),
  week: integer("week").notNull(),
  record: text("record", { mode: "json" }).$type<WeekPatch>().notNull(),
}, (table) => [primaryKey({ columns: [table.userId, table.week] })]);

export const studyDays = sqliteTable("study_days", {
  userId: text("user_id").notNull(),
  day: integer("day").notNull(),
  activity: text("activity").notNull(),
  record: text("record", { mode: "json" }).$type<DayPatch>().notNull(),
}, (table) => [primaryKey({ columns: [table.userId, table.day, table.activity] })]);
