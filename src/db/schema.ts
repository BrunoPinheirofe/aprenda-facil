import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const lessonProgress = sqliteTable("lesson_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  trackId: text("track_id").notNull(),
  lessonSlug: text("lesson_slug").notNull(),
  completedAt: integer("completed_at", { mode: "timestamp" }).notNull(),
});

export const flashcards = sqliteTable("flashcards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  source: text("source", { enum: ["base", "user"] }).notNull().default("user"),
  externalId: text("external_id").unique(),
  trackId: text("track_id").notNull(),
  front: text("front").notNull(),
  back: text("back").notNull(),
  tags: text("tags").notNull().default("[]"),
  easeFactor: real("ease_factor").notNull().default(2.5),
  interval: integer("interval").notNull().default(0),
  repetitions: integer("repetitions").notNull().default(0),
  dueAt: integer("due_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const reviewLogs = sqliteTable("review_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  flashcardId: integer("flashcard_id")
    .notNull()
    .references(() => flashcards.id, { onDelete: "cascade" }),
  quality: integer("quality").notNull(),
  reviewedAt: integer("reviewed_at", { mode: "timestamp" }).notNull(),
});

export const notes = sqliteTable("notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  scope: text("scope", { enum: ["lesson", "kata", "general"] }).notNull(),
  refId: text("ref_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const kataAttempts = sqliteTable("kata_attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kataId: text("kata_id").notNull().unique(),
  phase: text("phase", { enum: ["red", "green", "refactor"] })
    .notNull()
    .default("red"),
  filesJson: text("files_json").notNull(),
  lastResultJson: text("last_result_json"),
  passedRed: integer("passed_red", { mode: "boolean" }).notNull().default(false),
  passedGreen: integer("passed_green", { mode: "boolean" })
    .notNull()
    .default(false),
  passedRefactor: integer("passed_refactor", { mode: "boolean" })
    .notNull()
    .default(false),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  completedAt: integer("completed_at", { mode: "timestamp" }),
});
