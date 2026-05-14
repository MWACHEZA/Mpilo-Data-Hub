import { Router, type IRouter } from "express";
import { avg, count } from "drizzle-orm";
import { db, customerSurveyResponsesTable } from "@workspace/db";
import {
  SubmitCustomerSurveyBody,
  ListCustomerSurveysResponse,
  GetCustomerSurveySummaryResponse,
} from "@workspace/api-zod";
import type { Request } from "express";
import { analyzeComment } from "../nlp/analyze-comment.js";

type SessionRequest = Request & { session: { adminId?: number } };

const router: IRouter = Router();

router.post("/customer-surveys", async (req, res): Promise<void> => {
  const parsed = SubmitCustomerSurveyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const {
    customerName,
    contactInfo,
    branchLocation,
    language = "en",
    q1Score,
    q2Score,
    q3Score,
    q4Score,
    q5Score,
    q6Score,
    q7Score,
    q8Score,
    comments,
  } = parsed.data;

  const totalScore =
    q1Score + q2Score + q3Score + q4Score + q5Score + q6Score + q7Score + q8Score;

  let commentLanguageDetected: string | null = null;
  let commentSentiment: string | null = null;
  let commentTranslation: string | null = null;

  if (comments && comments.trim().length > 0) {
    try {
      const nlp = await analyzeComment(comments.trim(), language ?? "en");
      commentLanguageDetected = nlp.languageDetected;
      commentSentiment = nlp.sentiment;
      commentTranslation = nlp.translationEn;
    } catch {
      // NLP failure is non-fatal — proceed without analysis
    }
  }

  const [row] = await db
    .insert(customerSurveyResponsesTable)
    .values({
      customerName: customerName ?? null,
      contactInfo: contactInfo ?? null,
      branchLocation: branchLocation ?? null,
      language: language ?? "en",
      q1Score,
      q2Score,
      q3Score,
      q4Score,
      q5Score,
      q6Score,
      q7Score,
      q8Score,
      totalScore,
      comments: comments ?? null,
      commentLanguageDetected,
      commentSentiment,
      commentTranslation,
    })
    .returning();

  res.status(201).json({
    id: row.id,
    customerName: row.customerName,
    contactInfo: row.contactInfo,
    branchLocation: row.branchLocation,
    language: row.language,
    commentLanguageDetected: row.commentLanguageDetected,
    commentSentiment: row.commentSentiment,
    commentTranslation: row.commentTranslation,
    q1Score: row.q1Score,
    q2Score: row.q2Score,
    q3Score: row.q3Score,
    q4Score: row.q4Score,
    q5Score: row.q5Score,
    q6Score: row.q6Score,
    q7Score: row.q7Score,
    q8Score: row.q8Score,
    totalScore: row.totalScore,
    comments: row.comments,
    submittedAt: row.submittedAt.toISOString(),
  });
});

router.get("/customer-surveys/summary", async (req: Request, res): Promise<void> => {
  const session = (req as SessionRequest).session;
  if (!session.adminId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const [row] = await db
    .select({
      totalResponses: count(),
      averageTotal: avg(customerSurveyResponsesTable.totalScore),
      averageQ1: avg(customerSurveyResponsesTable.q1Score),
      averageQ2: avg(customerSurveyResponsesTable.q2Score),
      averageQ3: avg(customerSurveyResponsesTable.q3Score),
      averageQ4: avg(customerSurveyResponsesTable.q4Score),
      averageQ5: avg(customerSurveyResponsesTable.q5Score),
      averageQ6: avg(customerSurveyResponsesTable.q6Score),
      averageQ7: avg(customerSurveyResponsesTable.q7Score),
      averageQ8: avg(customerSurveyResponsesTable.q8Score),
    })
    .from(customerSurveyResponsesTable);

  res.json(
    GetCustomerSurveySummaryResponse.parse({
      totalResponses: Number(row?.totalResponses ?? 0),
      averageTotal: parseFloat(String(row?.averageTotal ?? 0)),
      averageQ1: parseFloat(String(row?.averageQ1 ?? 0)),
      averageQ2: parseFloat(String(row?.averageQ2 ?? 0)),
      averageQ3: parseFloat(String(row?.averageQ3 ?? 0)),
      averageQ4: parseFloat(String(row?.averageQ4 ?? 0)),
      averageQ5: parseFloat(String(row?.averageQ5 ?? 0)),
      averageQ6: parseFloat(String(row?.averageQ6 ?? 0)),
      averageQ7: parseFloat(String(row?.averageQ7 ?? 0)),
      averageQ8: parseFloat(String(row?.averageQ8 ?? 0)),
    }),
  );
});

router.get("/customer-surveys", async (req: Request, res): Promise<void> => {
  const session = (req as SessionRequest).session;
  if (!session.adminId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const rows = await db
    .select()
    .from(customerSurveyResponsesTable)
    .orderBy(customerSurveyResponsesTable.submittedAt);

  res.json(
    ListCustomerSurveysResponse.parse(
      rows.map((r) => ({
        ...r,
        submittedAt: r.submittedAt.toISOString(),
      })),
    ),
  );
});

export default router;
