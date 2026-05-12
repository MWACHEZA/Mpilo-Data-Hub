import { Router, type IRouter } from "express";
import { eq, avg, count, sql } from "drizzle-orm";
import { db, surveyResponsesTable, departmentsTable } from "@workspace/db";
import {
  SubmitSurveyBody,
  ListSurveysQueryParams,
  GetSurveySummaryQueryParams,
  ListSurveysResponse,
  GetSurveySummaryResponse,
  GetDepartmentBreakdownResponse,
} from "@workspace/api-zod";
import type { Request } from "express";

const router: IRouter = Router();

router.post("/surveys", async (req, res): Promise<void> => {
  const parsed = SubmitSurveyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { departmentId, position, q1Score, q2Score, q3Score, q4Score, q5Score, q6Score, comments } = parsed.data;
  const totalScore = q1Score + q2Score + q3Score + q4Score + q5Score + q6Score;

  const [row] = await db
    .insert(surveyResponsesTable)
    .values({ departmentId, position, q1Score, q2Score, q3Score, q4Score, q5Score, q6Score, totalScore, comments: comments ?? null })
    .returning();

  const [dept] = await db.select().from(departmentsTable).where(eq(departmentsTable.id, row.departmentId));

  res.status(201).json({
    id: row.id,
    departmentId: row.departmentId,
    departmentName: dept?.name ?? "",
    position: row.position,
    q1Score: row.q1Score,
    q2Score: row.q2Score,
    q3Score: row.q3Score,
    q4Score: row.q4Score,
    q5Score: row.q5Score,
    q6Score: row.q6Score,
    totalScore: row.totalScore,
    comments: row.comments,
    submittedAt: row.submittedAt.toISOString(),
  });
});

router.get("/surveys/summary", async (req: Request, res): Promise<void> => {
  const session = (req as Request & { session: { adminId?: number } }).session;
  if (!session.adminId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = GetSurveySummaryQueryParams.safeParse(req.query);

  const result = await db
    .select({
      totalResponses: count(),
      averageTotal: avg(surveyResponsesTable.totalScore),
      averageQ1: avg(surveyResponsesTable.q1Score),
      averageQ2: avg(surveyResponsesTable.q2Score),
      averageQ3: avg(surveyResponsesTable.q3Score),
      averageQ4: avg(surveyResponsesTable.q4Score),
      averageQ5: avg(surveyResponsesTable.q5Score),
      averageQ6: avg(surveyResponsesTable.q6Score),
    })
    .from(surveyResponsesTable);

  const row = result[0];

  res.json(
    GetSurveySummaryResponse.parse({
      totalResponses: Number(row?.totalResponses ?? 0),
      averageTotal: parseFloat(String(row?.averageTotal ?? 0)),
      averageQ1: parseFloat(String(row?.averageQ1 ?? 0)),
      averageQ2: parseFloat(String(row?.averageQ2 ?? 0)),
      averageQ3: parseFloat(String(row?.averageQ3 ?? 0)),
      averageQ4: parseFloat(String(row?.averageQ4 ?? 0)),
      averageQ5: parseFloat(String(row?.averageQ5 ?? 0)),
      averageQ6: parseFloat(String(row?.averageQ6 ?? 0)),
    }),
  );
});

router.get("/surveys/department-breakdown", async (req: Request, res): Promise<void> => {
  const session = (req as Request & { session: { adminId?: number } }).session;
  if (!session.adminId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const rows = await db
    .select({
      departmentId: departmentsTable.id,
      departmentName: departmentsTable.name,
      responseCount: count(surveyResponsesTable.id),
      averageScore: avg(surveyResponsesTable.totalScore),
    })
    .from(departmentsTable)
    .leftJoin(surveyResponsesTable, eq(surveyResponsesTable.departmentId, departmentsTable.id))
    .groupBy(departmentsTable.id, departmentsTable.name)
    .orderBy(departmentsTable.name);

  res.json(
    GetDepartmentBreakdownResponse.parse(
      rows.map((r) => ({
        departmentId: r.departmentId,
        departmentName: r.departmentName,
        responseCount: Number(r.responseCount),
        averageScore: parseFloat(String(r.averageScore ?? 0)),
      })),
    ),
  );
});

router.get("/surveys", async (req: Request, res): Promise<void> => {
  const session = (req as Request & { session: { adminId?: number } }).session;
  if (!session.adminId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const rows = await db
    .select({
      id: surveyResponsesTable.id,
      departmentId: surveyResponsesTable.departmentId,
      departmentName: departmentsTable.name,
      position: surveyResponsesTable.position,
      q1Score: surveyResponsesTable.q1Score,
      q2Score: surveyResponsesTable.q2Score,
      q3Score: surveyResponsesTable.q3Score,
      q4Score: surveyResponsesTable.q4Score,
      q5Score: surveyResponsesTable.q5Score,
      q6Score: surveyResponsesTable.q6Score,
      totalScore: surveyResponsesTable.totalScore,
      comments: surveyResponsesTable.comments,
      submittedAt: surveyResponsesTable.submittedAt,
    })
    .from(surveyResponsesTable)
    .innerJoin(departmentsTable, eq(surveyResponsesTable.departmentId, departmentsTable.id))
    .orderBy(sql`${surveyResponsesTable.submittedAt} desc`);

  res.json(
    ListSurveysResponse.parse(
      rows.map((r) => ({
        ...r,
        submittedAt: r.submittedAt.toISOString(),
      })),
    ),
  );
});

export default router;
