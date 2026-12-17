export interface FormatINROptions {
  /** Compact lakhs and crores using the units printed in the Film OS kit. */
  compact?: boolean;
  /** Preserve paise where a value represents a minor-unit payment amount. */
  maximumFractionDigits?: number;
}

/** One Indian-locale INR formatter shared by Film OS financial surfaces. */
export function formatINR(
  value: number,
  { compact = false, maximumFractionDigits = 0 }: FormatINROptions = {}
): string {
  const absolute = Math.abs(value);
  if (compact && absolute >= 100_000) {
    const divisor = absolute >= 10_000_000 ? 10_000_000 : 100_000;
    const suffix = divisor === 10_000_000 ? "Cr" : "L";
    const scaled = absolute / divisor;
    const amount = new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: scaled < 10 ? 2 : 1,
    }).format(scaled);
    return `${value < 0 ? "−" : ""}₹${amount} ${suffix}`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits,
  }).format(value);
}
