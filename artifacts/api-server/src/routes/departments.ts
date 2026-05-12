import { Router, type IRouter } from "express";
import { db, departmentsTable } from "@workspace/db";
import { ListDepartmentsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/departments", async (req, res): Promise<void> => {
  const departments = await db
    .select()
    .from(departmentsTable)
    .orderBy(departmentsTable.name);
  res.json(ListDepartmentsResponse.parse(departments));
});

export default router;
