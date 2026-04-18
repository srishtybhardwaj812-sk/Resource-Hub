import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { subjectsTable } from "./subjects";

export const resourcesTable = pgTable("resources", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  subjectId: integer("subject_id").notNull().references(() => subjectsTable.id),
  fileType: text("file_type").notNull().default("PDF"),
  fileSize: text("file_size").notNull().default("0 KB"),
  downloadCount: integer("download_count").notNull().default(0),
  tags: text("tags").array().notNull().default([]),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
  isVerified: boolean("is_verified").notNull().default(false),
  isTopperNote: boolean("is_topper_note").notNull().default(false),
  downloadUrl: text("download_url").notNull(),
  isUserUploaded: boolean("is_user_uploaded").notNull().default(false),
  uploadedBy: text("uploaded_by"),
  objectPath: text("object_path"),
  status: text("status").notNull().default("approved"),
});

export const insertResourceSchema = createInsertSchema(resourcesTable).omit({ id: true });
export type InsertResource = z.infer<typeof insertResourceSchema>;
export type Resource = typeof resourcesTable.$inferSelect;
