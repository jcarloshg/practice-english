const MAX_TICKS = 11

/** Round steps from 0, always ending at n, so the axis shows the whole scale without crowding. */
export function axisTicks(n: number) {
  const step = [1, 2, 5, 10, 20, 50, 100, 200].find((size) => n / size < MAX_TICKS) ?? 500
  const ticks = Array.from({ length: Math.floor(n / step) + 1 }, (_, index) => index * step)
  const last = ticks[ticks.length - 1]
  if (last === n) return ticks
  // A round number right before n would collide with it.
  return [...(n - last < step / 2 ? ticks.slice(0, -1) : ticks), n]
}
