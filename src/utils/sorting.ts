export type SortRule = { by: "name" | "price"; direction: "asc" | "desc" };

// Keys must match the dropdown labels exactly.
export const sortRules: Record<string, SortRule> = {
  "Name: A to Z": { by: "name", direction: "asc" },
  "Name: Z to A": { by: "name", direction: "desc" },
  "Price: Low to High": { by: "price", direction: "asc" },
  "Price: High to Low": { by: "price", direction: "desc" },
};

export function sortNames(
  values: string[],
  direction: "asc" | "desc",
): string[] {
  const copy = [...values].sort((a, b) => a.localeCompare(b));
  return direction === "asc" ? copy : copy.reverse();
}

export function sortNumbers(
  values: number[],
  direction: "asc" | "desc",
): number[] {
  const copy = [...values].sort((a, b) => a - b);
  return direction === "asc" ? copy : copy.reverse();
}
