export const COLORS = {
  noir950: "#080808",
  noir900: "#121212",
  noir800: "#1E1E1E",
  alabaster50: "#FAF8F5",
  alabaster100: "#F3EFEA",
  gold400: "#D4AF37",
  gold500: "#C5A880",
  gold600: "#9B7C56",
  neutral300: "#D4D4D4",
  neutral400: "#A3A3A3",
  neutral500: "#737373",
  emerald400: "#34D399",
  amber400: "#FBBF24",
  red400: "#F87171",
} as const;

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

