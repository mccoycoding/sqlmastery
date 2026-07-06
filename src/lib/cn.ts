/** Tiny className combiner — avoids pulling in clsx for a one-liner. */
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}
