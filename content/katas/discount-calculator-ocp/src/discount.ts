export type CustomerTier = "regular" | "vip" | "employee" | "partner";

export function calculateDiscount(amount: number, tier: CustomerTier): number {
  switch (tier) {
    case "regular":
      return 0;
    case "vip":
      return amount * 0.1;
    case "employee":
      return amount * 0.3;
    default:
      return 0;
  }
}
