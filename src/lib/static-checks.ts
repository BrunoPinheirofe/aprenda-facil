import ts from "typescript";
import type { KataStaticRule } from "./content";

export interface StaticCheckItem {
  id: string;
  label: string;
  passed: boolean;
  message: string;
}

export interface StaticCheckReport {
  typecheckPassed: boolean;
  typeErrors: string[];
  rules: StaticCheckItem[];
  allPassed: boolean;
}

export function runStaticChecks(
  files: Record<string, string>,
  rules: KataStaticRule[]
): StaticCheckReport {
  const typeErrors = runTypeCheck(files);
  const ruleResults = rules.map((rule) => evaluateRule(rule, files));

  const typecheckPassed = typeErrors.length === 0;
  const allPassed =
    typecheckPassed && ruleResults.every((r) => r.passed);

  return {
    typecheckPassed,
    typeErrors,
    rules: ruleResults,
    allPassed,
  };
}

function runTypeCheck(files: Record<string, string>): string[] {
  const errors: string[] = [];

  for (const [filePath, code] of Object.entries(files)) {
    const sourceFile = ts.createSourceFile(
      filePath,
      code,
      ts.ScriptTarget.ES2022,
      true
    );

    const diagnostics = (sourceFile as unknown as {
      parseDiagnostics?: ts.DiagnosticWithLocation[];
    }).parseDiagnostics;

    if (diagnostics && diagnostics.length > 0) {
      for (const diag of diagnostics) {
        const msg = ts.flattenDiagnosticMessageText(diag.messageText, "\n");
        const { line, character } = sourceFile.getLineAndCharacterOfPosition(
          diag.start
        );
        errors.push(`${filePath}:${line + 1}:${character + 1} - ${msg}`);
      }
    }
  }

  return errors;
}

function evaluateRule(
  rule: KataStaticRule,
  files: Record<string, string>
): StaticCheckItem {
  const content = files[rule.targetFile] ?? "";

  switch (rule.kind) {
    case "no-regex-in-file": {
      if (!rule.pattern) {
        return { id: rule.id, label: rule.label, passed: true, message: "Sem padrão configurado." };
      }
      const regex = new RegExp(rule.pattern, "gm");
      const found = regex.test(content);
      return {
        id: rule.id,
        label: rule.label,
        passed: !found,
        message: found ? rule.message : "OK — padrão proibido não encontrado.",
      };
    }

    case "must-contain-pattern": {
      if (!rule.pattern) {
        return { id: rule.id, label: rule.label, passed: false, message: "Padrão não configurado." };
      }
      const regex = new RegExp(rule.pattern, "gm");
      const found = regex.test(content);
      return {
        id: rule.id,
        label: rule.label,
        passed: found,
        message: found ? "OK — abstração/estrutura encontrada." : rule.message,
      };
    }

    case "min-classes-or-interfaces": {
      const sourceFile = ts.createSourceFile(
        rule.targetFile,
        content,
        ts.ScriptTarget.ES2022,
        true
      );
      let count = 0;
      const visit = (node: ts.Node) => {
        if (
          ts.isInterfaceDeclaration(node) ||
          ts.isClassDeclaration(node) ||
          ts.isTypeAliasDeclaration(node)
        ) {
          count += 1;
        }
        ts.forEachChild(node, visit);
      };
      visit(sourceFile);
      const min = rule.value ?? 2;
      const passed = count >= min;
      return {
        id: rule.id,
        label: rule.label,
        passed,
        message: passed
          ? `OK — ${count} tipo(s)/classe(s) encontrados (mín. ${min}).`
          : `${rule.message} (encontrado: ${count}, mínimo: ${min})`,
      };
    }

    case "max-function-lines": {
      const maxLines = rule.value ?? 25;
      const sourceFile = ts.createSourceFile(
        rule.targetFile,
        content,
        ts.ScriptTarget.ES2022,
        true
      );
      let longest = 0;
      let longestName = "";
      const visit = (node: ts.Node) => {
        if (
          ts.isFunctionDeclaration(node) ||
          ts.isMethodDeclaration(node) ||
          ts.isArrowFunction(node)
        ) {
          const start = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line;
          const end = sourceFile.getLineAndCharacterOfPosition(node.getEnd()).line;
          const length = end - start + 1;
          if (length > longest) {
            longest = length;
            longestName =
              (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node)) && node.name
                ? node.name.getText()
                : "função anônima";
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(sourceFile);
      const passed = longest <= maxLines;
      return {
        id: rule.id,
        label: rule.label,
        passed,
        message: passed
          ? `OK — maior função tem ${longest} linha(s) (máx. ${maxLines}).`
          : `${rule.message} (${longestName}: ${longest} linhas, máx. ${maxLines})`,
      };
    }

    default:
      return { id: rule.id, label: rule.label, passed: true, message: "OK" };
  }
}
