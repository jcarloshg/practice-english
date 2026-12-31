/** Up to 4 decimals, without trailing zeros. */
export const short = (value: number) => String(Number(value.toFixed(4)))

/** Like `short`, but very small and very large numbers keep their size in scientific notation. */
export const tiny = (value: number) => (value !== 0 && (Math.abs(value) < 0.0001 || Math.abs(value) >= 1e6) ? value.toExponential(3) : short(value))

/** A whole number written as an exponent, such as ¹⁰. */
export const superscript = (value: number) => String(value).replace(/\d/g, (digit) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)])

/** `from · (from − 1) · … · to`, cut in the middle when it is long. */
export function product(from: number, to: number) {
  const length = from - to + 1
  const factors = Array.from({ length }, (_, index) => from - index)
  return length > 5 ? `${factors.slice(0, 3).join(' · ')} · … · ${to}` : factors.join(' · ')
}
