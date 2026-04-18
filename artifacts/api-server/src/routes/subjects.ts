import { Router } from "express";
import { db, subjectsTable, resourcesTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import {
  GetSubjectParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/subjects", async (req, res) => {
  const subjects = await db.select().from(subjectsTable).orderBy(subjectsTable.name);
  const resourceCounts = await db
    .select({ subjectId: resourcesTable.subjectId, count: count() })
    .from(resourcesTable)
    .groupBy(resourcesTable.subjectId);

  const countMap = new Map(resourceCounts.map((r) => [r.subjectId, r.count]));

  const result = subjects.map((s) => ({
    id: s.id,
    name: s.name,
    code: s.code,
    description: s.description,
    semester: s.semester,
    course: s.course,
    iconName: s.iconName,
    resourceCount: countMap.get(s.id) ?? 0,
  }));

  res.json(result);
});

router.get("/subjects/:subjectId", async (req, res) => {
  const parsed = GetSubjectParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid subject ID" });
    return;
  }

  const { subjectId } = parsed.data;
  const [subject] = await db
    .select()
    .from(subjectsTable)
    .where(eq(subjectsTable.id, subjectId))
    .limit(1);

  if (!subject) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }

  const [resourceCount] = await db
    .select({ count: count() })
    .from(resourcesTable)
    .where(eq(resourcesTable.subjectId, subjectId));

  res.json({
    ...subject,
    resourceCount: resourceCount?.count ?? 0,
  });
});

export default router;
