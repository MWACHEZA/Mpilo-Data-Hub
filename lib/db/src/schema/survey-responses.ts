import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { departmentsTable } from "./departments";

export const surveyResponsesTable = pgTable("survey_responses", {
  id: serial("id").primaryKey(),
  departmentId: integer("department_id")
    .notNull()
    .references(() => departmentsTable.id),
  position: text("position").notNull(),
  q1Score: integer("q1_score").notNull(),
  q2Score: integer("q2_score").notNull(),
  q3Score: integer("q3_score").notNull(),
  q4Score: integer("q4_score").notNull(),
  q5Score: integer("q5_score").notNull(),
  q6Score: integer("q6_score").notNull(),
  totalScore: integer("total_score").notNull(),
  comments: text("comments"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSurveyResponseSchema = createInsertSchema(surveyResponsesTable).omit({
  id: true,
  submittedAt: true,
});
export type InsertSurveyResponse = z.infer<typeof insertSurveyResponseSchema>;
export type SurveyResponse = typeof surveyResponsesTable.$inferSelect;
