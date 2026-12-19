import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

const dbPath =
  process.env.DATABASE_URL ??
  path.join(process.cwd(), "data", "aprenda-facil.db");

function ensureDbDirectory(filePath: string) {
  if (filePath === ":memory:") return;
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

const globalForDb = globalThis as unknown as {
  __aprendaFacilSqlite?: Database.Database;
};

function createSqliteConnection() {
  ensureDbDirectory(dbPath);
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS lesson_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      track_id TEXT NOT NULL,
      lesson_slug TEXT NOT NULL,
      completed_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS flashcards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT NOT NULL DEFAULT 'user',
      external_id TEXT UNIQUE,
      track_id TEXT NOT NULL,
      front TEXT NOT NULL,
      back TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      ease_factor REAL NOT NULL DEFAULT 2.5,
      interval INTEGER NOT NULL DEFAULT 0,
      repetitions INTEGER NOT NULL DEFAULT 0,
      due_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS review_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      flashcard_id INTEGER NOT NULL REFERENCES flashcards(id) ON DELETE CASCADE,
      quality INTEGER NOT NULL,
      reviewed_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scope TEXT NOT NULL,
      ref_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kata_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kata_id TEXT NOT NULL UNIQUE,
      phase TEXT NOT NULL DEFAULT 'red',
      files_json TEXT NOT NULL,
      last_result_json TEXT,
      passed_red INTEGER NOT NULL DEFAULT 0,
      passed_green INTEGER NOT NULL DEFAULT 0,
      passed_refactor INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL,
      completed_at INTEGER
    );
  `);

  return sqlite;
}

const sqlite =
  globalForDb.__aprendaFacilSqlite ?? createSqliteConnection();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__aprendaFacilSqlite = sqlite;
}

export const db = drizzle(sqlite, { schema });
export { sqlite };
