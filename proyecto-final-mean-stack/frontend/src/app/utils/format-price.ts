const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0
});

// Formats a number as Colombian pesos, e.g. 45000 -> "$ 45.000"
export function formatPrice(value: number): string {
  return copFormatter.format(Number(value) || 0);
}
