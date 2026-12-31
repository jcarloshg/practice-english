/** Up to 4 decimals, without trailing zeros. */
export const short = (value: number) => String(Number(value.toFixed(4)))

/** Like `short`, but very small and very large numbers keep their size in scientific notation. */
export const tiny = (value: number) => (value !== 0 && (Math.abs(value) < 0.0001 || Math.abs(value) >= 1e6) ? value.toExponential(3) : short(value))

/** A whole number written as an exponent, such as ¹⁰. */
export const superscript = (value: number) => String(value).replace(/\d/g, (digit) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)])
