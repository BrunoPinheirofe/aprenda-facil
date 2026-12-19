import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { flashcards, reviewLogs } from "@/db/schema";
import { calculateSM2 } from "@/lib/sm2";

const reviewSchema = z.object({
  quality: z.number().int().min(0).max(5),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const cardId = Number(id);
  if (!Number.isInteger(cardId) || cardId <= 0) {
    return NextResponse.json({ error: "ID inválido" }, { status: 400 });
  }

  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Quality inválido (0–5)" }, { status: 400 });
  }

  const card = db
    .select()
    .from(flashcards)
    .where(eq(flashcards.id, cardId))
    .get();

  if (!card) {
    return NextResponse.json({ error: "Flashcard não encontrado" }, { status: 404 });
  }

  const now = new Date();
  const next = calculateSM2(
    {
      easeFactor: card.easeFactor,
      interval: card.interval,
      repetitions: card.repetitions,
    },
    parsed.data.quality,
    now
  );

  const updated = db
    .update(flashcards)
    .set({
      easeFactor: next.easeFactor,
      interval: next.interval,
      repetitions: next.repetitions,
      dueAt: next.dueAt,
      updatedAt: now,
    })
    .where(eq(flashcards.id, cardId))
    .returning()
    .get();

  db.insert(reviewLogs)
    .values({
      flashcardId: cardId,
      quality: parsed.data.quality,
      reviewedAt: now,
    })
    .run();

  return NextResponse.json({
    card: { ...updated, tags: JSON.parse(updated.tags) as string[] },
  });
}
