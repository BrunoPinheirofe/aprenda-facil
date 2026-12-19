import { describe, expect, it } from "vitest";
import { fizzBuzz } from "../src/fizz-buzz";

describe("fizzBuzz", () => {
  it("retorna '1' para 1", () => {
    expect(fizzBuzz(1)).toBe("1");
  });

  it("retorna 'Fizz' para múltiplos de 3", () => {
    expect(fizzBuzz(3)).toBe("Fizz");
  });

  it("retorna 'Buzz' para múltiplos de 5", () => {
    expect(fizzBuzz(5)).toBe("Buzz");
  });

  it("retorna 'FizzBuzz' para múltiplos de 15", () => {
    expect(fizzBuzz(15)).toBe("FizzBuzz");
  });
});
