import { describe, expect, it } from "vitest";
import { calculateDiscount } from "../src/discount";

describe("calculateDiscount", () => {
  it("não aplica desconto para cliente regular", () => {
    expect(calculateDiscount(100, "regular")).toBe(0);
  });

  it("aplica 10% para VIP", () => {
    expect(calculateDiscount(100, "vip")).toBe(10);
  });

  it("aplica 30% para colaborador", () => {
    expect(calculateDiscount(100, "employee")).toBe(30);
  });

  it("aplica 15% para parceiro (partner)", () => {
    expect(calculateDiscount(100, "partner")).toBe(15);
  });
});
