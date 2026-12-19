import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Code2, RotateCcw } from "lucide-react";
import { lte, count } from "drizzle-orm";
import { db } from "@/db";
import { flashcards, kataAttempts } from "@/db/schema";
import { loadKatas, loadTracks } from "@/lib/content";
import { syncBaseFlashcards } from "@/lib/sync";

export const dynamic = "force-dynamic";

export default function HomePage() {
  syncBaseFlashcards();

  const tracks = loadTracks();
  const katas = loadKatas();
  const attempts = db.select().from(kataAttempts).all();
  const completedKatas = attempts.filter((a) => a.passedRefactor).length;

  const dueResult = db
    .select({ total: count() })
    .from(flashcards)
    .where(lte(flashcards.dueAt, new Date()))
    .get();
  const dueCards = dueResult?.total ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Painel de Estudos
        </h1>
        <p className="mt-2 text-slate-400">
          Pratique <strong className="text-slate-200">TDD</strong> e{" "}
          <strong className="text-slate-200">SOLID</strong> com ciclos guiados
          Red → Green → Refactor, testes reais no Vitest e revisão espaçada.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
            <span>Trilhas ativas</span>
            <BookOpen className="h-4 w-4 text-sky-400" />
          </div>
          <div className="text-3xl font-semibold text-white">{tracks.length}</div>
          <div className="text-xs text-slate-500 mt-1">TDD & SOLID no MVP</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
            <span>Katas concluídos</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-semibold text-white">
            {completedKatas} / {katas.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Ciclo completo + checagens</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
            <span>Flashcards para revisar</span>
            <RotateCcw className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-3xl font-semibold text-white">{dueCards}</div>
          <div className="text-xs text-slate-500 mt-1">Algoritmo SM-2</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Code2 className="h-5 w-5 text-emerald-400" />
              Katas em destaque
            </h2>
            <Link
              href="/katas"
              className="text-xs text-emerald-400 hover:underline flex items-center gap-1"
            >
              Ver todos <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {katas.map((kata) => {
              const attempt = attempts.find((a) => a.kataId === kata.id);
              return (
                <Link
                  key={kata.id}
                  href={`/katas/${kata.id}`}
                  className="block rounded-lg border border-slate-800/80 bg-slate-950/60 p-4 hover:border-emerald-500/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-100">
                      {kata.title}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {kata.trackId.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{kata.summary}</p>
                  <div className="flex items-center gap-2 mt-3 text-[11px]">
                    <span
                      className={
                        attempt?.passedRed ? "text-rose-400" : "text-slate-600"
                      }
                    >
                      ● Red
                    </span>
                    <span
                      className={
                        attempt?.passedGreen ? "text-emerald-400" : "text-slate-600"
                      }
                    >
                      ● Green
                    </span>
                    <span
                      className={
                        attempt?.passedRefactor ? "text-sky-400" : "text-slate-600"
                      }
                    >
                      ● Refactor
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-sky-400" />
              Trilhas de estudo
            </h2>
            <Link
              href="/tracks"
              className="text-xs text-sky-400 hover:underline flex items-center gap-1"
            >
              Abrir trilhas <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {tracks.map((track) => (
              <Link
                key={track.id}
                href={`/tracks#${track.id}`}
                className="block rounded-lg border border-slate-800/80 bg-slate-950/60 p-4 hover:border-sky-500/50 transition-colors"
              >
                <div className="font-medium text-slate-100">{track.title}</div>
                <p className="text-xs text-slate-400 mt-1">{track.description}</p>
                <div className="text-[11px] text-slate-500 mt-2">
                  {track.lessons.length} lição(ões) disponíveis
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
