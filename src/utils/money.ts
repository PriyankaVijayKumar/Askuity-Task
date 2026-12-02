export const toCents = (text: string): number => {
  const match = text.replace(/,/g, "").match(/\d+(\.\d+)?/);
  if (!match) throw new Error(`No price found in "${text}"`);
  return Math.round(parseFloat(match[0]) * 100);
};

export const sumCents = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0);
