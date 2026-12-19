"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Play, RotateCcw, ShieldCheck, XCircle } from "lucide-react";
import type { KataMeta } from "@/lib/content";

type Phase = "red" | "green" | "refactor";

interface RunResponse {
  phasePassed: boolean;
  nextPhase: Phase;
  feedback: string;
  testResult: {
    success: boolean;
    numPassedTests: number;
    numFailedTests: number;
    numTotalTests: number;
    assertions: Array<{
      name: string;
      status: "passed" | "failed" | "skipped";
      message?: string;
    }>;
    hasSyntaxOrImportError: boolean;
    rawError?: string;
  };
  staticReport: {
    typecheckPassed: boolean;
    typeErrors: string[];
    rules: Array<{
      id: string;
      label: string;
      passed: boolean;
      message: string;
    }>;
    allPassed: boolean;
  } | null;
  progress: {
    passedRed: boolean;
    passedGreen: boolean;
    passedRefactor: boolean;
  };
}

interface KataLabProps {
  kata: KataMeta;
  initialPhase: Phase;
  initialFiles: Record<string, string>;
  initialProgress: {
    passedRed: boolean;
    passedGreen: boolean;
    passedRefactor: boolean;
  };
}

const phaseStyles: Record<Phase, { label: string; active: string; badge: string }> = {
  red: {
    label: "1. Red",
    active: "border-rose-500 bg-rose-500/15 text-rose-300",
    badge: "text-rose-400",
  },
  green: {
    label: "2. Green",
    active: "border-emerald-500 bg-emerald-500/15 text-emerald-300",
    badge: "text-emerald-400",
  },
  refactor: {
    label: "3. Refactor",
    active: "border-sky-500 bg-sky-500/15 text-sky-300",
    badge: "text-sky-400",
  },
};

export function KataLab({
  kata,
  initialPhase,
  initialFiles,
  initialProgress,
}: KataLabProps) {
  const filePaths = Object.keys(initialFiles);
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const [files, setFiles] = useState<Record<string, string>>(initialFiles);
  const [activeFile, setActiveFile] = useState<string>(filePaths[0] ?? "");
  const [progress, setProgress] = useState(initialProgress);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleRun() {
    setRunning(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/katas/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kataId: kata.id,
          phase,
          files,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Erro ao rodar testes.");
        return;
      }
      setResult(data as RunResponse);
      setProgress(data.progress);
      if (data.nextPhase && data.nextPhase !== phase) {
        setPhase(data.nextPhase);
      }
    } catch {
      setErrorMsg("Falha de rede ao executar Vitest local.");
    } finally {
      setRunning(false);
    }
  }

  function handleResetFiles() {
    const defaults: Record<string, string> = {};
    for (const f of kata.files) {
      defaults[f.path] = f.content;
    }
    setFiles(defaults);
    setResult(null);
  }

  return (
    <div className="space-y-6">
      {/* Phase stepper */}
      <div className="grid grid-cols-3 gap-3">
        {(["red", "green", "refactor"] as Phase[]).map((p) => {
          const isCurrent = phase === p;
          const isDone =
            (p === "red" && progress.passedRed) ||
            (p === "green" && progress.passedGreen) ||
            (p === "refactor" && progress.passedRefactor);
          return (
            <button
              key={p}
              type="button"
              onClick={() => setPhase(p)}
              className={`rounded-xl border p-3 text-left transition-colors ${
                isCurrent
                  ? phaseStyles[p].active
                  : "border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>{phaseStyles[p].label}</span>
                {isDone && <CheckCircle2 className="h-4 w-4" />}
              </div>
              <div className="text-[11px] opacity-80 mt-1 line-clamp-2">
                {kata.instructions[p]}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main split workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#0d1118] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/70 px-3 py-2">
            <div className="flex items-center gap-1 overflow-x-auto">
              {filePaths.map((filePath) => (
                <button
                  key={filePath}
                  type="button"
                  onClick={() => setActiveFile(filePath)}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors ${
                    activeFile === filePath
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {filePath}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0 ml-2">
              <button
                type="button"
                onClick={handleResetFiles}
                title="Restaurar arquivos originais"
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRun}
                disabled={running}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-medium transition-colors"
              >
                {running ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                Rodar ({phase.toUpperCase()})
              </button>
            </div>
          </div>

          <textarea
            value={files[activeFile] ?? ""}
            onChange={(e) =>
              setFiles((prev) => ({ ...prev, [activeFile]: e.target.value }))
            }
            spellCheck={false}
            className="code-editor flex-1 min-h-[420px] w-full bg-[#0b0f16] p-4 text-sm leading-relaxed text-slate-100 focus:outline-none resize-y"
          />
        </div>

        {/* Results & static checks panel */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-1">
              Objetivo da fase {phase}
            </div>
            <p className="text-sm text-slate-200">{kata.instructions[phase]}</p>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
              {errorMsg}
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div
                className={`rounded-xl border p-4 text-sm ${
                  result.phasePassed
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                    : "border-amber-500/40 bg-amber-500/10 text-amber-200"
                }`}
              >
                <div className="font-semibold mb-1">
                  {result.phasePassed ? "Etapa aprovada!" : "Ajustes necessários"}
                </div>
                <p className="text-xs opacity-90">{result.feedback}</p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
                <div className="flex items-center justify-between text-sm font-medium text-white">
                  <span>Resultado Vitest</span>
                  <span className="text-xs text-slate-400">
                    {result.testResult.numPassedTests} passaram ·{" "}
                    {result.testResult.numFailedTests} falharam
                  </span>
                </div>

                {result.testResult.rawError && (
                  <pre className="text-xs text-rose-300 bg-rose-950/30 border border-rose-900/60 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                    {result.testResult.rawError}
                  </pre>
                )}

                <ul className="space-y-2">
                  {result.testResult.assertions.map((a, idx) => (
                    <li
                      key={`${a.name}-${idx}`}
                      className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-xs"
                    >
                      <div className="flex items-start gap-2">
                        {a.status === "passed" ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="text-slate-200 font-medium break-words">
                            {a.name}
                          </div>
                          {a.message && (
                            <pre className="mt-1 text-[11px] text-rose-300 whitespace-pre-wrap break-words">
                              {a.message}
                            </pre>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {result.staticReport && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-white">
                    <ShieldCheck className="h-4 w-4 text-sky-400" />
                    Checagens Estáticas (Refactor)
                  </div>

                  {!result.staticReport.typecheckPassed && (
                    <pre className="text-xs text-rose-300 bg-rose-950/30 rounded-lg p-2.5 whitespace-pre-wrap">
                      {result.staticReport.typeErrors.join("\n")}
                    </pre>
                  )}

                  <ul className="space-y-2">
                    {result.staticReport.rules.map((r) => (
                      <li
                        key={r.id}
                        className="flex items-start gap-2 text-xs rounded-lg border border-slate-800 bg-slate-950/60 p-2.5"
                      >
                        {r.passed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="text-slate-200 font-medium">
                            {r.label}
                          </div>
                          <div className="text-slate-400 mt-0.5">{r.message}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
