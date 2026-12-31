// Reviews and credentials need proof before the public sees them (CLAUDE.md, non-negotiable 1).

/** In production, only what is verified. Elsewhere everything, to see the design. */
export function publishable<T>(
  items: readonly T[],
  isVerified: (item: T) => boolean,
  production: boolean,
): T[] {
  return production ? items.filter((item) => isVerified(item)) : [...items];
}
