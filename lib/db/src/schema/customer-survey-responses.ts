import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const customerSurveyResponsesTable = pgTable("customer_survey_responses", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name"),
  contactInfo: text("contact_info"),
  branchLocation: text("branch_location"),
  language: text("language").notNull().default("en"),
  q1Score: integer("q1_score").notNull(),
  q2Score: integer("q2_score").notNull(),
  q3Score: integer("q3_score").notNull(),
  q4Score: integer("q4_score").notNull(),
  q5Score: integer("q5_score").notNull(),
  q6Score: integer("q6_score").notNull(),
  q7Score: integer("q7_score").notNull(),
  q8Score: integer("q8_score").notNull(),
  totalScore: integer("total_score").notNull(),
  comments: text("comments"),
  commentLanguageDetected: text("comment_language_detected"),
  commentSentiment: text("comment_sentiment"),
  commentTranslation: text("comment_translation"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCustomerSurveyResponseSchema = createInsertSchema(customerSurveyResponsesTable).omit({
  id: true,
  submittedAt: true,
});
export type InsertCustomerSurveyResponse = z.infer<typeof insertCustomerSurveyResponseSchema>;
export type CustomerSurveyResponse = typeof customerSurveyResponsesTable.$inferSelect;
