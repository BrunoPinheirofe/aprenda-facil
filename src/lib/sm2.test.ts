import { describe, expect, it } from "vitest";
import { calculateSM2 } from "./sm2";

describe("calculateSM2", () => {
  it("reseta repetições e intervalo quando quality < 3", () => {
    const res = calculateSM2(
      { easeFactor: 2.5, interval: 10, repetitions: 3 },
      1,
      new Date("2026-01-01T00:00:00Z")
    );
    expect(res.repetitions).toBe(0);
    expect(res.interval).toBe(1);
    expect(res.dueAt.toISOString()).toBe("2026-01-02T00:00:00.000Z");
  });

  it("evolui intervalo de 1 -> 6 -> arredondado por easeFactor", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const r1 = calculateSM2({ easeFactor: 2.5, interval: 0, repetitions: 0 }, 4, now);
    expect(r1.interval).toBe(1);
    expect(r1.repetitions).toBe(1);

    const r2 = calculateSM2(r1, 4, now);
    expect(r2.interval).toBe(6);
    expect(r2.repetitions).toBe(2);

    const r3 = calculateSM2(r2, 4, now);
    expect(r3.interval).toBe(15);
    expect(r3.repetitions).toBe(3);
  });
});
