export function formatRand(cents: number): string {
  const rand = cents / 100;
  return 'R' + rand.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function randToCents(input: string): number | null {
  const cleaned = input.trim().replace(/^R/i, '').replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const cents = Math.round(parseFloat(cleaned) * 100);
  if (cents < 0) return null;
  return cents;
}
