import { eq } from "drizzle-orm";
import { db } from "@/db";
import { flashcards } from "@/db/schema";
import { loadBaseFlashcards } from "./content";

export function syncBaseFlashcards(): void {
  const baseCards = loadBaseFlashcards();
  const now = new Date();

  for (const card of baseCards) {
    const existing = db
      .select({ id: flashcards.id })
      .from(flashcards)
      .where(eq(flashcards.externalId, card.externalId))
      .get();

    if (!existing) {
      db.insert(flashcards)
        .values({
          source: "base",
          externalId: card.externalId,
          trackId: card.trackId,
          front: card.front,
          back: card.back,
          tags: JSON.stringify(card.tags),
          easeFactor: 2.5,
          interval: 0,
          repetitions: 0,
          dueAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .run();
    }
  }
}
