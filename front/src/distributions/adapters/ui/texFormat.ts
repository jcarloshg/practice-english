import { tiny } from './format'

/** A number in LaTeX, with very small and very large ones as a power of ten. */
export function texNumber(value: number) {
  const [mantissa, exponent] = tiny(value).split('e')
  return exponent === undefined ? mantissa : `${mantissa} \\times 10^{${Number(exponent)}}`
}

/** `from · (from − 1) · … · to` in LaTeX, cut in the middle when it is long. */
export function texProduct(from: number, to: number) {
  const factors = Array.from({ length: from - to + 1 }, (_, index) => from - index)
  return factors.length > 5 ? `${factors.slice(0, 3).join(' \\cdot ')} \\cdots ${to}` : factors.join(' \\cdot ')
}
