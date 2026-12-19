import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { kataAttempts } from "@/db/schema";
import { loadKataById } from "@/lib/content";
import { runVitestForKata } from "@/lib/tdd-runner";
import { runStaticChecks } from "@/lib/static-checks";

const runSchema = z.object({
  kataId: z.string().min(1),
  phase: z.enum(["red", "green", "refactor"]),
  files: z.record(z.string(), z.string()),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = runSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Payload inválido", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { kataId, phase, files } = parsed.data;
    const kata = loadKataById(kataId);

    if (!kata) {
      return NextResponse.json({ error: "Kata não encontrado" }, { status: 404 });
    }

    const testResult = await runVitestForKata(files);
    const staticReport =
      phase === "refactor"
        ? runStaticChecks(files, kata.staticRules)
        : null;

    let phasePassed = false;
    let feedback = "";

    if (phase === "red") {
      phasePassed =
        !testResult.hasSyntaxOrImportError &&
        testResult.numTotalTests > 0 &&
        testResult.numFailedTests > 0;
      feedback = phasePassed
        ? "Fase Red concluída! O teste falhou por comportamento esperado."
        : testResult.hasSyntaxOrImportError
        ? "Corrija o erro de sintaxe ou import antes de avançar."
        : "Na fase Red, ao menos um teste precisa falhar por asserção.";
    } else if (phase === "green") {
      phasePassed =
        !testResult.hasSyntaxOrImportError &&
        testResult.numTotalTests > 0 &&
        testResult.success;
      feedback = phasePassed
        ? "Fase Green concluída! Todos os testes passaram."
        : "Ainda existem testes falhando. Implemente o mínimo para ficar verde.";
    } else if (phase === "refactor") {
      const checksOk = staticReport?.allPassed ?? false;
      phasePassed =
        !testResult.hasSyntaxOrImportError &&
        testResult.success &&
        checksOk;
      feedback = phasePassed
        ? "Kata concluído! Testes verdes e todas as checagens estáticas aprovadas."
        : !testResult.success
        ? "A refatoração quebrou algum teste. Ajuste para voltar ao verde."
        : "Os testes passaram, mas há alertas nas checagens estáticas de refatoração.";
    }

    const now = new Date();
    const existing = db
      .select()
      .from(kataAttempts)
      .where(eq(kataAttempts.kataId, kataId))
      .get();

    const passedRed = (existing?.passedRed ?? false) || (phase === "red" && phasePassed);
    const passedGreen =
      (existing?.passedGreen ?? false) || (phase === "green" && phasePassed);
    const passedRefactor =
      (existing?.passedRefactor ?? false) || (phase === "refactor" && phasePassed);

    const nextPhase: "red" | "green" | "refactor" =
      phasePassed && phase === "red"
        ? "green"
        : phasePassed && phase === "green"
        ? "refactor"
        : phase;

    const payload = {
      kataId,
      phase: nextPhase,
      filesJson: JSON.stringify(files),
      lastResultJson: JSON.stringify({ testResult, staticReport, feedback }),
      passedRed,
      passedGreen,
      passedRefactor,
      updatedAt: now,
      completedAt: passedRefactor ? existing?.completedAt ?? now : null,
    };

    if (existing) {
      db.update(kataAttempts)
        .set(payload)
        .where(eq(kataAttempts.id, existing.id))
        .run();
    } else {
      db.insert(kataAttempts).values(payload).run();
    }

    return NextResponse.json({
      phasePassed,
      nextPhase,
      feedback,
      testResult,
      staticReport,
      progress: {
        passedRed,
        passedGreen,
        passedRefactor,
      },
    });
  } catch (err) {
    console.error("Erro ao executar kata:", err);
    return NextResponse.json(
      { error: "Erro interno ao executar o runner do kata." },
      { status: 500 }
    );
  }
}
