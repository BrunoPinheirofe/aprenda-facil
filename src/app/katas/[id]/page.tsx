import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { kataAttempts } from "@/db/schema";
import { loadKataById } from "@/lib/content";
import { KataLab } from "@/components/KataLab";

export const dynamic = "force-dynamic";

export default async function KataDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const kata = loadKataById(id);

  if (!kata) {
    notFound();
  }

  const attempt = db
    .select()
    .from(kataAttempts)
    .where(eq(kataAttempts.kataId, kata.id))
    .get();

  const defaultFiles: Record<string, string> = {};
  for (const f of kata.files) {
    defaultFiles[f.path] = f.content;
  }

  const initialFiles = attempt
    ? (JSON.parse(attempt.filesJson) as Record<string, string>)
    : defaultFiles;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/katas"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para katas
        </Link>
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl font-bold text-white">{kata.title}</h1>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
            {kata.trackId.toUpperCase()} · {kata.difficulty}
          </span>
        </div>
        <p className="text-sm text-slate-400 mt-1">{kata.summary}</p>
      </div>

      <KataLab
        kata={kata}
        initialPhase={attempt?.phase ?? "red"}
        initialFiles={initialFiles}
        initialProgress={{
          passedRed: attempt?.passedRed ?? false,
          passedGreen: attempt?.passedGreen ?? false,
          passedRefactor: attempt?.passedRefactor ?? false,
        }}
      />
    </div>
  );
}
