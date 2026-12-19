import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export interface TestAssertionResult {
  name: string;
  status: "passed" | "failed" | "skipped";
  message?: string;
}

export interface KataRunOutput {
  success: boolean;
  numPassedTests: number;
  numFailedTests: number;
  numTotalTests: number;
  assertions: TestAssertionResult[];
  hasSyntaxOrImportError: boolean;
  rawError?: string;
}

function sanitizeRelativePath(relPath: string): string {
  const normalized = path.posix.normalize(relPath.replace(/\\/g, "/"));
  if (
    normalized.startsWith("..") ||
    path.isAbsolute(normalized) ||
    !normalized.endsWith(".ts")
  ) {
    throw new Error(`Caminho inválido no kata: ${relPath}`);
  }
  return normalized;
}

export async function runVitestForKata(
  files: Record<string, string>
): Promise<KataRunOutput> {
  const tmpBase = path.join(process.cwd(), ".tmp-katas");
  fs.mkdirSync(tmpBase, { recursive: true });
  const runDir = path.join(tmpBase, `run-${crypto.randomUUID()}`);
  fs.mkdirSync(runDir, { recursive: true });

  const jsonReportPath = path.join(runDir, "vitest-report.json");

  try {
    for (const [relPath, content] of Object.entries(files)) {
      const safeRel = sanitizeRelativePath(relPath);
      const target = path.join(runDir, safeRel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content, "utf-8");
    }

    const vitestConfig = `
import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    reporters: ["json"],
    outputFile: "${jsonReportPath.replace(/\\/g, "\\\\")}",
  },
});
`;
    fs.writeFileSync(path.join(runDir, "vitest.config.mts"), vitestConfig, "utf-8");

    const vitestBin = path.join(
      process.cwd(),
      "node_modules",
      "vitest",
      "vitest.mjs"
    );

    let stderr = "";
    try {
      await execFileAsync(process.execPath, [vitestBin, "run", "--config", "vitest.config.mts"], {
        cwd: runDir,
        timeout: 15000,
        env: {
          ...process.env,
          NO_COLOR: "1",
        },
      });
    } catch (err: unknown) {
      const execErr = err as { stderr?: string; stdout?: string; message?: string };
      stderr = execErr.stderr ?? execErr.stdout ?? execErr.message ?? "";
    }

    if (!fs.existsSync(jsonReportPath)) {
      return {
        success: false,
        numPassedTests: 0,
        numFailedTests: 0,
        numTotalTests: 0,
        assertions: [],
        hasSyntaxOrImportError: true,
        rawError: stderr.slice(0, 1500) || "Não foi possível executar o Vitest.",
      };
    }

    const report = JSON.parse(fs.readFileSync(jsonReportPath, "utf-8")) as {
      success: boolean;
      numPassedTests: number;
      numFailedTests: number;
      numTotalTests: number;
      testResults: Array<{
        status: string;
        message?: string;
        assertionResults: Array<{
          fullName: string;
          status: "passed" | "failed" | "pending" | "skipped";
          failureMessages: string[];
        }>;
      }>;
    };

    const assertions: TestAssertionResult[] = [];
    let hasSuiteCrash = false;
    let rawSuiteError: string | undefined;

    for (const suite of report.testResults ?? []) {
      if (suite.status === "failed" && suite.assertionResults.length === 0) {
        hasSuiteCrash = true;
        rawSuiteError = suite.message ?? stderr.slice(0, 1500);
      }
      for (const a of suite.assertionResults ?? []) {
        assertions.push({
          name: a.fullName,
          status: a.status === "passed" ? "passed" : a.status === "failed" ? "failed" : "skipped",
          message: a.failureMessages?.join("\n")?.slice(0, 600),
        });
      }
    }

    return {
      success: report.success && !hasSuiteCrash,
      numPassedTests: report.numPassedTests ?? 0,
      numFailedTests: report.numFailedTests ?? 0,
      numTotalTests: report.numTotalTests ?? 0,
      assertions,
      hasSyntaxOrImportError: hasSuiteCrash,
      rawError: hasSuiteCrash ? rawSuiteError : undefined,
    };
  } finally {
    fs.rmSync(runDir, { recursive: true, force: true });
  }
}
