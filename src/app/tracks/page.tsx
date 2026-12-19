import Link from "next/link";
import { BookOpen, Clock } from "lucide-react";
import { loadTracks } from "@/lib/content";

export const dynamic = "force-dynamic";

export default function TracksPage() {
  const tracks = loadTracks();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Trilhas Guiadas
        </h1>
        <p className="mt-2 text-slate-400">
          Teoria curta e direta antes de colocar a mão na massa nos katas.
        </p>
      </div>

      <div className="space-y-8">
        {tracks.map((track) => (
          <section
            key={track.id}
            id={track.id}
            className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-sky-400" />
                  {track.title}
                </h2>
                <p className="text-sm text-slate-400 mt-1">{track.description}</p>
              </div>
              <Link
                href="/katas"
                className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25"
              >
                Ir para Katas
              </Link>
            </div>

            <div className="space-y-6">
              {track.lessons.map((lesson) => (
                <article
                  key={lesson.slug}
                  className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-5"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-lg font-medium text-slate-100">
                      {lesson.title}
                    </h3>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {lesson.durationMinutes} min
                    </span>
                  </div>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300 font-sans">
                    {lesson.markdown}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
