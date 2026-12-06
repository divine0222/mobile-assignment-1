/**
 * `performance.now()` in milliseconds, behind a module so call sites stay plain.
 * Used for the mount timer in the list-performance screen.
 */
export function now(): number {
  return performance.now();
}
