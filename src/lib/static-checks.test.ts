import { describe, expect, it } from "vitest";
import { runStaticChecks } from "./static-checks";

describe("runStaticChecks", () => {
  it("reprova switch quando a regra no-regex-in-file proíbe switch", () => {
    const report = runStaticChecks(
      {
        "src/discount.ts": `export function calc(t: string) { switch (t) { default: return 0; } }`,
      },
      [
        {
          id: "no-switch",
          label: "Sem switch",
          kind: "no-regex-in-file",
          targetFile: "src/discount.ts",
          pattern: "\\bswitch\\s*\\(",
          message: "Use Strategy Pattern.",
        },
      ]
    );
    expect(report.allPassed).toBe(false);
    expect(report.rules[0].passed).toBe(false);
  });

  it("aprova código limpo com type/interface e sem switch", () => {
    const report = runStaticChecks(
      {
        "src/discount.ts": `
          export interface DiscountStrategy { apply(amount: number): number; }
          export const strategies: Record<string, DiscountStrategy> = {
            vip: { apply: (amount) => amount * 0.1 },
          };
        `,
      },
      [
        {
          id: "no-switch",
          label: "Sem switch",
          kind: "no-regex-in-file",
          targetFile: "src/discount.ts",
          pattern: "\\bswitch\\s*\\(",
          message: "Use Strategy Pattern.",
        },
        {
          id: "has-abstraction",
          label: "Definir interface/type",
          kind: "min-classes-or-interfaces",
          targetFile: "src/discount.ts",
          value: 1,
          message: "Defina interface.",
        },
      ]
    );
    expect(report.allPassed).toBe(true);
  });
});
