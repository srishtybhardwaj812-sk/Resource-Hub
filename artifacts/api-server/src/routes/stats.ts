import { Router } from "express";
import { db, resourcesTable, subjectsTable } from "@workspace/db";
import { count, sum, eq } from "drizzle-orm";

const router = Router();

router.get("/stats", async (req, res) => {
  const [resourceCount] = await db.select({ count: count() }).from(resourcesTable);
  const [subjectCount] = await db.select({ count: count() }).from(subjectsTable);
  const [downloadSum] = await db
    .select({ total: sum(resourcesTable.downloadCount) })
    .from(resourcesTable);

  res.json({
    totalResources: resourceCount?.count ?? 0,
    totalSubjects: subjectCount?.count ?? 0,
    totalDownloads: parseInt(String(downloadSum?.total ?? "0"), 10),
    totalStudents: 12500,
  });
});

router.get("/stats/subjects", async (req, res) => {
  const subjects = await db.select().from(subjectsTable);
  const counts = await db
    .select({ subjectId: resourcesTable.subjectId, count: count() })
    .from(resourcesTable)
    .groupBy(resourcesTable.subjectId);

  const countMap = new Map(counts.map((c) => [c.subjectId, c.count]));

  res.json(
    subjects.map((s) => ({
      subjectId: s.id,
      subjectName: s.name,
      resourceCount: countMap.get(s.id) ?? 0,
    }))
  );
});

export default router;
