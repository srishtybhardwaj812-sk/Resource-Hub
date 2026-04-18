import { Router } from "express";
import { db, resourcesTable, subjectsTable } from "@workspace/db";
import { eq, desc, ilike, or, and, sql } from "drizzle-orm";
import { generateResourcePdf } from "../pdf-generator";
import { ObjectStorageService } from "../lib/objectStorage";
import {
  ListSubjectResourcesParams,
  ListSubjectResourcesQueryParams,
  ListResourcesQueryParams,
  GetResourceParams,
  DownloadResourceParams,
  ListLatestResourcesQueryParams,
  ListPopularResourcesQueryParams,
  SearchResourcesQueryParams,
} from "@workspace/api-zod";

const router = Router();

function getApiDownloadUrl(req: { hostname: string; protocol: string }, resourceId: number): string {
  return `/api/resources/${resourceId}/download`;
}

function formatResource(r: typeof resourcesTable.$inferSelect, subjectName: string) {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    category: r.category,
    subjectId: r.subjectId,
    subjectName,
    fileType: r.fileType,
    fileSize: r.fileSize,
    downloadCount: r.downloadCount,
    tags: r.tags ?? [],
    uploadedAt: r.uploadedAt.toISOString(),
    isVerified: r.isVerified,
    isTopperNote: r.isTopperNote,
    downloadUrl: `/api/resources/${r.id}/download`,
    isUserUploaded: r.isUserUploaded ?? false,
    uploadedBy: r.uploadedBy ?? null,
    objectPath: r.objectPath ?? null,
    status: r.status ?? "approved",
  };
}

router.get("/subjects/:subjectId/resources", async (req, res) => {
  const paramsParsed = ListSubjectResourcesParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid subject ID" });
    return;
  }

  const queryParsed = ListSubjectResourcesQueryParams.safeParse(req.query);
  const category = queryParsed.success ? queryParsed.data.category : undefined;

  const { subjectId } = paramsParsed.data;

  const [subject] = await db
    .select()
    .from(subjectsTable)
    .where(eq(subjectsTable.id, subjectId))
    .limit(1);

  if (!subject) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }

  const conditions = [eq(resourcesTable.subjectId, subjectId)];
  if (category) {
    conditions.push(eq(resourcesTable.category, category));
  }

  const resources = await db
    .select()
    .from(resourcesTable)
    .where(and(...conditions))
    .orderBy(desc(resourcesTable.uploadedAt));

  res.json(resources.map((r) => formatResource(r, subject.name)));
});

router.get("/resources/latest", async (req, res) => {
  const parsed = ListLatestResourcesQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 10) : 10;

  const resources = await db
    .select({
      resource: resourcesTable,
      subjectName: subjectsTable.name,
    })
    .from(resourcesTable)
    .leftJoin(subjectsTable, eq(resourcesTable.subjectId, subjectsTable.id))
    .orderBy(desc(resourcesTable.uploadedAt))
    .limit(limit);

  res.json(
    resources.map(({ resource, subjectName }) =>
      formatResource(resource, subjectName ?? "Unknown")
    )
  );
});

router.get("/resources/popular", async (req, res) => {
  const parsed = ListPopularResourcesQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 10) : 10;

  const resources = await db
    .select({
      resource: resourcesTable,
      subjectName: subjectsTable.name,
    })
    .from(resourcesTable)
    .leftJoin(subjectsTable, eq(resourcesTable.subjectId, subjectsTable.id))
    .orderBy(desc(resourcesTable.downloadCount))
    .limit(limit);

  res.json(
    resources.map(({ resource, subjectName }) =>
      formatResource(resource, subjectName ?? "Unknown")
    )
  );
});

router.get("/resources", async (req, res) => {
  const parsed = ListResourcesQueryParams.safeParse(req.query);
  const { category, subjectId, limit } = parsed.success
    ? parsed.data
    : { category: undefined, subjectId: undefined, limit: 20 };

  const conditions = [];
  if (category) conditions.push(eq(resourcesTable.category, category));
  if (subjectId) conditions.push(eq(resourcesTable.subjectId, subjectId));

  const resources = await db
    .select({
      resource: resourcesTable,
      subjectName: subjectsTable.name,
    })
    .from(resourcesTable)
    .leftJoin(subjectsTable, eq(resourcesTable.subjectId, subjectsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(resourcesTable.uploadedAt))
    .limit(limit ?? 20);

  res.json(
    resources.map(({ resource, subjectName }) =>
      formatResource(resource, subjectName ?? "Unknown")
    )
  );
});

router.get("/resources/:resourceId", async (req, res) => {
  const parsed = GetResourceParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid resource ID" });
    return;
  }

  const { resourceId } = parsed.data;

  const [row] = await db
    .select({ resource: resourcesTable, subjectName: subjectsTable.name })
    .from(resourcesTable)
    .leftJoin(subjectsTable, eq(resourcesTable.subjectId, subjectsTable.id))
    .where(eq(resourcesTable.id, resourceId))
    .limit(1);

  if (!row) {
    res.status(404).json({ error: "Resource not found" });
    return;
  }

  res.json(formatResource(row.resource, row.subjectName ?? "Unknown"));
});

router.get("/resources/:resourceId/download", async (req, res) => {
  const parsed = DownloadResourceParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid resource ID" });
    return;
  }

  const { resourceId } = parsed.data;

  const [row] = await db
    .select({ resource: resourcesTable, subjectName: subjectsTable.name })
    .from(resourcesTable)
    .leftJoin(subjectsTable, eq(resourcesTable.subjectId, subjectsTable.id))
    .where(eq(resourcesTable.id, resourceId))
    .limit(1);

  if (!row) {
    res.status(404).json({ error: "Resource not found" });
    return;
  }

  await db
    .update(resourcesTable)
    .set({ downloadCount: sql`${resourcesTable.downloadCount} + 1` })
    .where(eq(resourcesTable.id, resourceId));

  const r = row.resource;

  if (r.isUserUploaded && r.objectPath) {
    try {
      const storage = new ObjectStorageService();
      const file = await storage.getObjectEntityFile(r.objectPath);
      const downloadRes = await storage.downloadObject(file);
      const safeTitle = r.title.replace(/[^a-zA-Z0-9\s\-_]/g, "").replace(/\s+/g, "_").substring(0, 80);
      res.setHeader("Content-Disposition", `attachment; filename="${safeTitle}.pdf"`);
      res.setHeader("Content-Type", "application/pdf");
      const buf = Buffer.from(await downloadRes.arrayBuffer());
      res.send(buf);
    } catch {
      res.status(404).json({ error: "Uploaded file not found" });
    }
    return;
  }

  generateResourcePdf(
    {
      id: r.id,
      title: r.title,
      description: r.description ?? "",
      category: r.category,
      subjectName: row.subjectName ?? "Law",
      tags: r.tags,
      isVerified: r.isVerified ?? false,
      isTopperNote: r.isTopperNote ?? false,
    },
    res
  );
});

router.get("/search", async (req, res) => {
  const parsed = SearchResourcesQueryParams.safeParse(req.query);
  if (!parsed.success || !parsed.data.q) {
    res.status(400).json({ error: "Search query is required" });
    return;
  }

  const { q, category, subjectId } = parsed.data;
  const searchTerm = `%${q}%`;

  const conditions: ReturnType<typeof eq>[] = [
    or(
      ilike(resourcesTable.title, searchTerm),
      ilike(resourcesTable.description, searchTerm)
    ) as ReturnType<typeof eq>,
  ];

  if (category) conditions.push(eq(resourcesTable.category, category));
  if (subjectId) conditions.push(eq(resourcesTable.subjectId, subjectId));

  const resources = await db
    .select({ resource: resourcesTable, subjectName: subjectsTable.name })
    .from(resourcesTable)
    .leftJoin(subjectsTable, eq(resourcesTable.subjectId, subjectsTable.id))
    .where(and(...conditions))
    .orderBy(desc(resourcesTable.downloadCount))
    .limit(50);

  res.json(
    resources.map(({ resource, subjectName }) =>
      formatResource(resource, subjectName ?? "Unknown")
    )
  );
});

export default router;
