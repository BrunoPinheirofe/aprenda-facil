import Link from "next/link";
import { ArrowRight, Code2 } from "lucide-react";
import { db } from "@/db";
import { kataAttempts } from "@/db/schema";
import { loadKatas } from "@/lib/content";

export const dynamic = "force-dynamic";

export default function KatasPage() {
  const katas = loadKatas();
  const attempts = db.select().from(kataAttempts).all();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Laboratório de Katas
        </h1>
        <p className="mt-2 text-slate-400">
          Cada kata segue o ciclo guiado{" "}
          <span className="text-rose-400 font-medium">Red</span> →{" "}
          <span className="text-emerald-400 font-medium">Green</span> →{" "}
          <span className="text-sky-400 font-medium">Refactor</span> com Vitest
          real e checagens estáticas no backend local.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {katas.map((kata) => {
          const attempt = attempts.find((a) => a.kataId === kata.id);
          return (
            <div
              key={kata.id}
              className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 font-medium">
                    {kata.trackId.toUpperCase()}
                  </span>
                  <span className="text-xs text-slate-400">{kata.difficulty}</span>
                </div>
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <Code2 className="h-5 w-5 text-emerald-400" />
                  {kata.title}
                </h2>
                <p className="text-sm text-slate-400 mt-2">{kata.summary}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs">
                  <span
                    className={`px-2 py-0.5 rounded border ${
                      attempt?.passedRed
                        ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                        : "border-slate-800 text-slate-500"
                    }`}
                  >
                    Red {attempt?.passedRed ? "✓" : ""}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded border ${
                      attempt?.passedGreen
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-800 text-slate-500"
                    }`}
                  >
                    Green {attempt?.passedGreen ? "✓" : ""}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded border ${
                      attempt?.passedRefactor
                        ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
                        : "border-slate-800 text-slate-500"
                    }`}
                  >
                    Refactor {attempt?.passedRefactor ? "✓" : ""}
                  </span>
                </div>

                <Link
                  href={`/katas/${kata.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors"
                >
                  Abrir Laboratório
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
