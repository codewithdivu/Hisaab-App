/**
 * Format paise to INR display string
 * All monetary values are stored as integers in paise (₹1 = 100 paise)
 */
export function formatINR(paise: number, showDecimals = false): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(rupees);
}

/** Convert rupees (float) to paise (integer) */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/** Convert paise to rupees */
export function paiseToRupees(paise: number): number {
  return paise / 100;
}

/** Format as compact: ₹1.2L, ₹45K */
export function formatCompact(paise: number): string {
  const rupees = paise / 100;
  if (rupees >= 100000) {
    return `₹${(rupees / 100000).toFixed(1)}L`;
  }
  if (rupees >= 1000) {
    return `₹${(rupees / 1000).toFixed(1)}K`;
  }
  return `₹${Math.round(rupees)}`;
}

/** Format rupees in Indian system: 1,00,000 */
export function formatIndianNumber(rupees: number): string {
  const formatted = rupees.toLocaleString('en-IN');
  return `₹${formatted}`;
}

/** Parse user input string to paise */
export function parseAmountInput(input: string): number {
  const cleaned = input.replace(/[₹,\s]/g, '');
  const parsed = parseFloat(cleaned);
  if (isNaN(parsed) || parsed <= 0) return 0;
  return rupeesToPaise(parsed);
}

/** Format paise for display input (rupees string) */
export function paiseToDisplayString(paise: number): string {
  if (paise === 0) return '';
  return (paise / 100).toString();
}
