import { Router } from "express";
import { db, resourcesTable, subjectsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const VALID_CATEGORIES = ["notes", "case_laws", "previous_papers", "important_questions", "bare_acts", "assignments"];

router.post("/uploads/resources", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const { title, description, category, subjectId, tags, uploadedBy, objectPath, fileSize } = body;

  if (!title || typeof title !== "string" || title.trim().length < 3) {
    res.status(400).json({ error: "Title is required (min 3 chars)" });
    return;
  }
  if (!description || typeof description !== "string" || description.trim().length < 5) {
    res.status(400).json({ error: "Description is required (min 5 chars)" });
    return;
  }
  if (!category || !VALID_CATEGORIES.includes(category as string)) {
    res.status(400).json({ error: "Invalid category" });
    return;
  }
  if (!subjectId || typeof subjectId !== "number") {
    res.status(400).json({ error: "subjectId is required" });
    return;
  }
  if (!objectPath || typeof objectPath !== "string") {
    res.status(400).json({ error: "objectPath is required" });
    return;
  }

  const safeTitle = (title as string).trim();
  const safeDescription = (description as string).trim();
  const safeCategory = category as string;
  const safeSubjectId = subjectId as number;
  const safeObjectPath = objectPath as string;
  const safeFileSize = typeof fileSize === "string" ? fileSize : "Unknown";
  const safeUploadedBy = typeof uploadedBy === "string" && uploadedBy.trim() ? uploadedBy.trim() : "Anonymous Student";
  const safeTags = Array.isArray(tags) ? (tags as string[]) : [];

  const [subject] = await db
    .select()
    .from(subjectsTable)
    .where(eq(subjectsTable.id, safeSubjectId))
    .limit(1);

  if (!subject) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }

  const [newResource] = await db
    .insert(resourcesTable)
    .values({
      title: safeTitle,
      description: safeDescription,
      category: safeCategory,
      subjectId: safeSubjectId,
      tags: safeTags,
      uploadedBy: safeUploadedBy,
      objectPath: safeObjectPath,
      fileSize: safeFileSize,
      fileType: "PDF",
      isUserUploaded: true,
      isVerified: false,
      isTopperNote: false,
      downloadUrl: `/api/resources/0/download`,
      status: "approved",
    })
    .returning();

  await db
    .update(resourcesTable)
    .set({ downloadUrl: `/api/resources/${newResource.id}/download` })
    .where(eq(resourcesTable.id, newResource.id));

  res.status(201).json({
    id: newResource.id,
    title: newResource.title,
    description: newResource.description,
    category: newResource.category,
    subjectId: newResource.subjectId,
    subjectName: subject.name,
    fileType: newResource.fileType,
    fileSize: newResource.fileSize,
    downloadCount: newResource.downloadCount,
    tags: newResource.tags,
    uploadedAt: newResource.uploadedAt.toISOString(),
    isVerified: newResource.isVerified,
    isTopperNote: newResource.isTopperNote,
    downloadUrl: `/api/resources/${newResource.id}/download`,
    isUserUploaded: newResource.isUserUploaded,
    uploadedBy: newResource.uploadedBy,
    objectPath: newResource.objectPath,
    status: newResource.status,
  });
});

export default router;
