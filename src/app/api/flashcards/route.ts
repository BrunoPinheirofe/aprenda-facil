import { NextResponse } from "next/server";
import { z } from "zod";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { flashcards } from "@/db/schema";
import { syncBaseFlashcards } from "@/lib/sync";

const createSchema = z.object({
  trackId: z.string().min(1),
  front: z.string().min(3),
  back: z.string().min(3),
  tags: z.array(z.string()).optional(),
});

export async function GET() {
  syncBaseFlashcards();
  const rows = db
    .select()
    .from(flashcards)
    .orderBy(asc(flashcards.dueAt))
    .all();

  return NextResponse.json({
    cards: rows.map((r) => ({
      ...r,
      tags: JSON.parse(r.tags) as string[],
    })),
  });
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = createSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados inválidos", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const now = new Date();
  const created = db
    .insert(flashcards)
    .values({
      source: "user",
      trackId: parsed.data.trackId,
      front: parsed.data.front.trim(),
      back: parsed.data.back.trim(),
      tags: JSON.stringify(parsed.data.tags ?? []),
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
      dueAt: now,
      createdAt: now,
      updatedAt: now,
    })
    .returning()
    .get();

  return NextResponse.json(
    { card: { ...created, tags: JSON.parse(created.tags) as string[] } },
    { status: 201 }
  );
}
