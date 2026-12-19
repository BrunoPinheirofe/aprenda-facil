import { asc } from "drizzle-orm";
import { db } from "@/db";
import { flashcards } from "@/db/schema";
import { syncBaseFlashcards } from "@/lib/sync";
import { FlashcardReviewer } from "@/components/FlashcardReviewer";

export const dynamic = "force-dynamic";

export default function ReviewPage() {
  syncBaseFlashcards();

  const rows = db
    .select()
    .from(flashcards)
    .orderBy(asc(flashcards.dueAt))
    .all();

  const cards = rows.map((r) => ({
    id: r.id,
    source: r.source,
    trackId: r.trackId,
    front: r.front,
    back: r.back,
    tags: JSON.parse(r.tags) as string[],
    interval: r.interval,
    repetitions: r.repetitions,
    dueAt: r.dueAt.toISOString(),
  }));

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Revisão Espaçada
        </h1>
        <p className="mt-2 text-slate-400">
          Fixe conceitos de TDD e SOLID com o algoritmo SM-2 e adicione seus
          próprios flashcards pessoais direto no SQLite.
        </p>
      </div>

      <FlashcardReviewer initialCards={cards} />
    </div>
  );
}
