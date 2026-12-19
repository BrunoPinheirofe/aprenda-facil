import fs from "node:fs";
import path from "node:path";

export interface LessonMeta {
  slug: string;
  title: string;
  summary: string;
  durationMinutes: number;
  order: number;
  markdown: string;
}

export interface TrackMeta {
  id: string;
  title: string;
  description: string;
  order: number;
  status: "active" | "upcoming";
  lessons: LessonMeta[];
}

export interface BaseFlashcard {
  externalId: string;
  trackId: string;
  front: string;
  back: string;
  tags: string[];
}

export interface KataStaticRule {
  id: string;
  label: string;
  kind: "no-regex-in-file" | "min-classes-or-interfaces" | "max-function-lines" | "must-contain-pattern";
  targetFile: string;
  pattern?: string;
  value?: number;
  message: string;
}

export interface KataFile {
  path: string;
  content: string;
  role: "source" | "test";
}

export interface KataMeta {
  id: string;
  trackId: string;
  title: string;
  difficulty: "Iniciante" | "Intermediário" | "Avançado";
  summary: string;
  instructions: {
    red: string;
    green: string;
    refactor: string;
  };
  staticRules: KataStaticRule[];
  files: KataFile[];
}

const CONTENT_DIR = path.join(process.cwd(), "content");

export function loadTracks(): TrackMeta[] {
  const tracksDir = path.join(CONTENT_DIR, "tracks");
  if (!fs.existsSync(tracksDir)) return [];

  const entries = fs.readdirSync(tracksDir, { withFileTypes: true });
  const tracks: TrackMeta[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const trackJsonPath = path.join(tracksDir, entry.name, "track.json");
    if (!fs.existsSync(trackJsonPath)) continue;

    const raw = JSON.parse(fs.readFileSync(trackJsonPath, "utf-8"));
    const lessonsDir = path.join(tracksDir, entry.name, "lessons");
    const lessons: LessonMeta[] = [];

    if (fs.existsSync(lessonsDir)) {
      const lessonFiles = fs
        .readdirSync(lessonsDir)
        .filter((f) => f.endsWith(".json"));

      for (const file of lessonFiles) {
        const lessonRaw = JSON.parse(
          fs.readFileSync(path.join(lessonsDir, file), "utf-8")
        );
        const mdPath = path.join(
          lessonsDir,
          file.replace(/\.json$/, ".md")
        );
        const markdown = fs.existsSync(mdPath)
          ? fs.readFileSync(mdPath, "utf-8")
          : "";
        lessons.push({
          ...lessonRaw,
          markdown,
        });
      }
      lessons.sort((a, b) => a.order - b.order);
    }

    tracks.push({
      ...raw,
      lessons,
    });
  }

  return tracks.sort((a, b) => a.order - b.order);
}

export function loadBaseFlashcards(): BaseFlashcard[] {
  const flashcardsDir = path.join(CONTENT_DIR, "flashcards");
  if (!fs.existsSync(flashcardsDir)) return [];

  const files = fs.readdirSync(flashcardsDir).filter((f) => f.endsWith(".json"));
  const cards: BaseFlashcard[] = [];

  for (const file of files) {
    const raw = JSON.parse(
      fs.readFileSync(path.join(flashcardsDir, file), "utf-8")
    ) as BaseFlashcard[];
    cards.push(...raw);
  }

  return cards;
}

export function loadKatas(): KataMeta[] {
  const katasDir = path.join(CONTENT_DIR, "katas");
  if (!fs.existsSync(katasDir)) return [];

  const entries = fs.readdirSync(katasDir, { withFileTypes: true });
  const katas: KataMeta[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const kataJsonPath = path.join(katasDir, entry.name, "kata.json");
    if (!fs.existsSync(kataJsonPath)) continue;

    const meta = JSON.parse(fs.readFileSync(kataJsonPath, "utf-8")) as Omit<
      KataMeta,
      "files"
    >;
    const files = collectKataFiles(path.join(katasDir, entry.name));
    katas.push({
      ...meta,
      files,
    });
  }

  return katas;
}

export function loadKataById(id: string): KataMeta | null {
  return loadKatas().find((k) => k.id === id) ?? null;
}

function collectKataFiles(kataRoot: string): KataFile[] {
  const result: KataFile[] = [];

  for (const folder of ["src", "tests"] as const) {
    const dir = path.join(kataRoot, folder);
    if (!fs.existsSync(dir)) continue;

    const files = fs.readdirSync(dir).filter((f) => f.endsWith(".ts"));
    for (const file of files.sort()) {
      const fullPath = path.join(dir, file);
      const relPath = `${folder}/${file}`;
      result.push({
        path: relPath,
        content: fs.readFileSync(fullPath, "utf-8"),
        role: folder === "tests" ? "test" : "source",
      });
    }
  }

  return result;
}
