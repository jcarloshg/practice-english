/** Reduces raw samples to `buckets` values in 0..1: the largest absolute sample of each bucket, scaled by the overall peak. */
export function reducePeaks(samples: ArrayLike<number>, buckets: number): number[] {
  const peaks = new Array<number>(buckets).fill(0)
  if (samples.length === 0 || buckets <= 0) return peaks

  const size = samples.length / buckets
  for (let b = 0; b < buckets; b++) {
    const from = Math.floor(b * size)
    const to = Math.max(from + 1, Math.floor((b + 1) * size))
    let max = 0
    for (let i = from; i < to && i < samples.length; i++) max = Math.max(max, Math.abs(samples[i]))
    peaks[b] = max
  }

  const overall = Math.max(...peaks)
  return overall === 0 ? peaks : peaks.map((p) => p / overall)
}
