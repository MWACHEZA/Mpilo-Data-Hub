import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, departmentsTable } from "@workspace/db";
import {
  ListDepartmentsResponse,
  CreateDepartmentBody,
  DeleteDepartmentParams,
} from "@workspace/api-zod";
import type { Request } from "express";

type SessionRequest = Request & { session: { adminId?: number } };

const router: IRouter = Router();

router.get("/departments", async (_req, res): Promise<void> => {
  const departments = await db
    .select()
    .from(departmentsTable)
    .orderBy(departmentsTable.name);
  res.json(ListDepartmentsResponse.parse(departments));
});

router.post("/departments", async (req: Request, res): Promise<void> => {
  const session = (req as SessionRequest).session;
  if (!session.adminId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = CreateDepartmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [dept] = await db
    .insert(departmentsTable)
    .values({ name: parsed.data.name })
    .returning();

  res.status(201).json({ id: dept.id, name: dept.name });
});

router.delete("/departments/:id", async (req: Request, res): Promise<void> => {
  const session = (req as SessionRequest).session;
  if (!session.adminId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [deleted] = await db
    .delete(departmentsTable)
    .where(eq(departmentsTable.id, id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Department not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
