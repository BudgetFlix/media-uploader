export function formatMegabytes(bytes: number) {
  return (bytes / 1_000_000).toFixed(1);
}

export function formatReleaseDate(
  value: Date | string | null | undefined,
): string | null {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString().slice(0, 10);
}
